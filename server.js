// server.js
import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import fs from "fs";
import { createAuthenticatedClient } from "@interledger/open-payments";
//import { createAuthenticatedClient, createUnauthenticatedClient } from "open-payments";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(bodyParser.json());

// Configuración Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// --- Configuración Open Payments ---
const privateKey = fs.readFileSync("./private.key", "utf8");
const CLIENT_CONFIG = {
  keyId: "my-key-id",
  privateKey: privateKey,
  walletAddressUrl: "https://wallet.interledger-test.dev/.well-known/open-payments.json",
};

// ====================================================
// ENDPOINTS
// ====================================================

// ✅ Login de sucursal
app.post("/loginBranch", async (req, res) => {
  const { correo, password } = req.body;
  if (!correo || !password) return res.status(400).json({ message: "Faltan datos" });

  try {
    const { data, error } = await supabase.from("sucursales").select("*").eq("correo", correo);
    if (error) throw error;
    if (data.length === 0) return res.status(401).json({ message: "Correo no encontrado" });

    const sucursal = data[0];
    if (sucursal.passw !== password) return res.status(401).json({ message: "Contraseña incorrecta" });

    res.json({
      message: "Login Branch exitoso",
      sucursal: { correo: sucursal.correo, id: sucursal.sucursalID },
    });
  } catch (error) {
    res.status(500).json({ message: "Error en el servidor", error: error.message });
  }
});

// ✅ Obtener lista de causas
app.get("/causas", async (req, res) => {
  try {
    const { data, error } = await supabase.from("causas").select("causaID, nombre, llave_publica");
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener causas", error: error.message });
  }
});

// ✅ Realizar compra con redondeo
app.post("/compras/realizar-compra", async (req, res) => {
  const { monto, redondeo, sucursalID, causaID, compradorID } = req.body;
  if (!monto || !redondeo || !sucursalID || !causaID || !compradorID) {
    return res.status(400).json({ message: "Faltan datos para procesar la compra." });
  }

  try {
    // 1. Datos de sucursal
    const { data: sucursalData, error: sucursalError } = await supabase
      .from("sucursales")
      .select("interledger_grant")
      .eq("sucursalID", sucursalID)
      .single();
    if (sucursalError || !sucursalData) throw new Error("Sucursal no encontrada o sin grant.");

    // 2. Datos de causa
    const { data: causaData, error: causaError } = await supabase
      .from("causas")
      .select("llave_publica")
      .eq("causaID", causaID)
      .single();
    if (causaError || !causaData) throw new Error("Causa no encontrada.");

    // 3. Pago Open Payments
    const authenticatedClient = await createAuthenticatedClient({
      ...CLIENT_CONFIG,
      grant: sucursalData.interledger_grant,
    });

    const quote = await authenticatedClient.quote.create({
      walletAddress: causaData.llave_publica,
      debitAmount: { assetCode: "USD", assetScale: 2, value: Math.round(redondeo * 100).toString() },
      method: "interact-redirect",
    });

    const outgoingPayment = await authenticatedClient.outgoingPayment.create({
      walletAddress: causaData.llave_publica,
      quoteId: quote.id,
    });

    // 4. Registrar compra en Supabase
    const { error: rpcError } = await supabase.rpc("realizar_compra", {
      c_compradorid: compradorID,
      c_sucursalid: sucursalID,
      c_redondeo: redondeo,
    });
    if (rpcError) throw rpcError;

    res.json({
      message: "¡Gracias! Tu redondeo ha sido registrado y enviado.",
      paymentDetails: outgoingPayment,
    });
  } catch (error) {
    console.error("Error procesando la compra:", error);
    res.status(500).json({ message: "Error al procesar la compra", error: error.message });
  }
});

// ✅ Estadísticas comprador
app.get("/compradores/:compradorID/estadisticas", async (req, res) => {
  const { compradorID } = req.params;
  try {
    const { data, error } = await supabase
      .from("vista_aportaciones_compradores")
      .select("total_aportado")
      .eq("compradorID", compradorID)
      .single();
    if (error) throw error;

    const { count, error: countError } = await supabase
      .from("compras")
      .select("*", { count: "exact", head: true })
      .eq("compradorID", compradorID);
    if (countError) throw countError;

    res.json({ totalDonado: data.total_aportado || 0, numeroDonaciones: count || 0 });
  } catch (error) {
    res.status(500).json({ message: "Error al obtener estadísticas", error: error.message });
  }
});

// ✅ Login Empresa
app.post("/loginEmpresa", async (req, res) => {
  const { usuario, password } = req.body;
  if (!usuario || !password) return res.status(400).json({ message: "Faltan datos" });

  try {
    const { data, error } = await supabase.from("empresas").select("*").eq("usuario", usuario).single();
    if (error) throw error;
    if (!data) return res.status(401).json({ message: "Usuario no encontrado" });
    if (data.passw !== password) return res.status(401).json({ message: "Contraseña incorrecta" });

    res.json({
      message: "Login Empresa exitoso",
      empresa: { id: data.empresaID, usuario: data.usuario, nombre: data.nombre },
    });
  } catch (err) {
    res.status(500).json({ message: "Error en el servidor", error: err.message });
  }
});

// ✅ Dashboard Empresa
app.get("/empresa/:empresaID/dashboard", async (req, res) => {
  const { empresaID } = req.params;
  try {
    const { data: sucursales, error: sucursalesError } = await supabase
      .from("sucursales")
      .select("*")
      .eq("empresaID", empresaID);
    if (sucursalesError) throw sucursalesError;

    const { data: donaciones, error: donacionesError } = await supabase
      .from("donaciones")
      .select("donado")
      .eq("empresaID", empresaID);
    if (donacionesError) throw donacionesError;

    const totalDonado = donaciones.reduce((acc, curr) => acc + curr.donado, 0);

    res.json({ sucursales, totalDonado });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al obtener datos", error: err.message });
  }
});

// ✅ CRUD Sucursales
app.post("/sucursales", async (req, res) => {
  const { empresaID, correo, passw, llave_publica, estado } = req.body;
  try {
    const { error } = await supabase.from("sucursales").insert({
      empresaID,
      correo,
      passw,
      llave_publica,
      estado,
    });
    if (error) throw error;
    res.json({ message: "Sucursal creada" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al crear sucursal", error: err.message });
  }
});

app.put("/sucursales/:sucursalID", async (req, res) => {
  const { sucursalID } = req.params;
  const { correo, passw, estado } = req.body;
  try {
    const { error } = await supabase.from("sucursales").update({ correo, passw, estado }).eq("sucursalID", sucursalID);
    if (error) throw error;
    res.json({ message: "Sucursal actualizada" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al actualizar sucursal", error: err.message });
  }
});

app.delete("/sucursales/:sucursalID", async (req, res) => {
  const { sucursalID } = req.params;
  try {
    const { error } = await supabase.from("sucursales").delete().eq("sucursalID", sucursalID);
    if (error) throw error;
    res.json({ message: "Sucursal eliminada" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al eliminar sucursal", error: err.message });
  }
});

// ====================================================
// INICIAR SERVIDOR
// ====================================================
app.listen(PORT, () => console.log("Servidor corriendo en http://localhost:${PORT}"));

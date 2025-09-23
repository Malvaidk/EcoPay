import { useEffect, useState } from "react";
import "./InicioEmpresas.css";

export default function InicioEmpresas({ empresa }) {
  const [sucursales, setSucursales] = useState([]);
  const [totalDonado, setTotalDonado] = useState(0);

  async function fetchData() {
    if (!empresa) return;
    try {
      const res = await fetch(
        `http://localhost:8080/empresa/${empresa.empresaid}/dashboard`
      );
      const data = await res.json();

      setSucursales(Array.isArray(data.sucursales) ? data.sucursales : []);
      setTotalDonado(data.totalDonado || 0);
    } catch (err) {
      console.error("Error cargando datos:", err);
    }
  }

  useEffect(() => {
    fetchData();
  }, [empresa]);

  if (!empresa) {
    return <p className="cargando">Cargando datos de la empresa...</p>;
  }

  return (
    <div className="inicio-container">
      <h1 className="titulo">Bienvenido, {empresa.usuario}</h1>
      <p className="total">
        Total donado: <strong>${totalDonado}</strong>
      </p>

      <table className="tabla">
        <thead>
          <tr>
            <th>ID</th>
            <th>Correo</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {sucursales.length > 0 ? (
            sucursales.map((s) => (
              <tr key={s.sucursalid}>
                <td>{s.sucursalid}</td>
                <td>{s.correo}</td>
                <td>{s.estado}</td>
                <td>
                  <button
                    className="btn eliminar"
                    onClick={() => eliminarSucursal(s.sucursalid)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="no-data">
                No hay sucursales registradas.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <button
        className="btn agregar"
        onClick={() => alert("Abrir modal para agregar sucursal")}
      >
        + Agregar Sucursal
      </button>
    </div>
  );

  async function eliminarSucursal(id) {
    if (!window.confirm("¿Seguro que quieres eliminar esta sucursal?")) return;
    await fetch(`http://localhost:8080/sucursales/${id}`, {
      method: "DELETE",
    });
    fetchData();
  }
}

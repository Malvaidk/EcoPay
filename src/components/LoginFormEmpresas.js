import { useState } from "react";

export default function LoginFormEmpresas({ onLoginSuccess }) {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:8080/loginEmpresa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario, password }),
      });

      const data = await res.json();
      setMessage(data.message);

      if (res.ok) {
        onLoginSuccess(data.empresa); // 👈 empresa ahora tiene { usuario, empresaid }
      }
    } catch {
      setMessage("Error de conexgión");
    }
  }

  return (
    <div className="form-container">
      <h2>Login Empresas</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Usuario"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Entrar</button>
      </form>
      {message && <p className="message">{message}</p>}
    </div>
  );
}

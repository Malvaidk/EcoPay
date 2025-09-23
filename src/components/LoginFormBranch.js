import { useState } from "react";

export default function LoginFormBranch({ onLoginSuccess }) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:8080/loginBranch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo, password }),
      });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) onLoginSuccess(data.sucursal);
    } catch {
      setMessage("Error de conexión");
    }
  }

  return (
    <div className="form-container">
      <h2>Login Branch</h2>
      <form onSubmit={handleSubmit}>
        <input type="email" placeholder="Correo" value={correo} onChange={e => setCorreo(e.target.value)} />
        <input type="password" placeholder="Contraseña" value={password} onChange={e => setPassword(e.target.value)} />
        <button type="submit">Entrar</button>
      </form>
      {message && <p className="message">{message}</p>}
    </div>
  );
}

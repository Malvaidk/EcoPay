// src/App.js

import { useState } from "react";
import LoginFormBranch from "./components/LoginFormBranch";
import InicioBranch from "./components/InicioBranch";
import LoginFormEmpresas from "./components/LoginFormEmpresas";
import InicioEmpresa from "./components/InicioEmpresas";
import "./App.css";

function App() {
  const [sucursal, setSucursal] = useState(null);
  const [empresa, setEmpresa] = useState(null);

  // Si una sucursal ha iniciado sesión, muestra su panel
  if (sucursal) {
    return <InicioBranch sucursal={sucursal} onLogout={() => setSucursal(null)} />;
  }

  // Si una empresa ha iniciado sesión, muestra su panel
  if (empresa) {
    return <InicioEmpresa empresa={empresa} onLogout={() => setEmpresa(null)} />;
  }

  // Si nadie ha iniciado sesión, muestra ambos formularios
  return (
    <div className="App">
      <div className="login-wrapper">
        <LoginFormBranch onLoginSuccess={setSucursal} />
        <LoginFormEmpresas onLoginSuccess={setEmpresa} />
      </div>
    </div>
  );
}

export default App;


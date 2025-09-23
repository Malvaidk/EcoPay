import "./InicioBranch.css";

export default function InicioBranch({ sucursal }) {
  if (!sucursal) {
    return <p className="cargando">Cargando datos de la sucursal...</p>;
  }

  return (
    <div className="branch-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2>Menú</h2>
        <button
          className="btn pago"
          onClick={() => alert("Abrir formulario para realizar pago")}
        >
          Realizar Pago
        </button>
      </aside>

      {/* Información de la sucursal */}
      <main className="branch-info">
        <h1 className="titulo">Sucursal</h1>
        <div className="info-card">
          <p>
            <strong>Empresa:</strong> {sucursal.nombre_empresa}
          </p>
          <p>
            <strong>Estado:</strong> {sucursal.estado}
          </p>
          <p>
            <strong>Llave pública:</strong> {sucursal.llave_publica}
          </p>
        </div>
      </main>
    </div>
  );
}

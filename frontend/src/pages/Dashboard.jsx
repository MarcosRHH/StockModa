import { useApp } from '../context/AppContext.jsx';
import Graficos from '../components/Graficos.jsx';

export default function Dashboard() {
  const { productos, ventas } = useApp();
  const activos = productos.filter((p) => p.activo);
  const unidades = activos.reduce((s, p) => s + p.stock, 0);
  const bajos = activos.filter((p) => p.stock <= 5);
  const totalVentas = ventas.reduce((s, v) => s + v.total, 0);

  return (
    <>
      <h2>Dashboard</h2>
      <div className="cards">
        <div className="card stat"><small>Productos activos</small><strong>{activos.length}</strong></div>
        <div className="card stat"><small>Unidades en stock</small><strong>{unidades}</strong></div>
        <div className="card stat warn"><small>Stock bajo (≤ 5)</small><strong>{bajos.length}</strong></div>
        <div className="card stat"><small>Ventas registradas</small><strong>Bs {totalVentas}</strong></div>
      </div>

      <Graficos />

      <div className="card">
        <h3>Productos con stock bajo</h3>
        {bajos.length === 0 ? (
          <p className="muted">Sin alertas.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>SKU</th><th>Producto</th><th>Talla</th><th>Color</th><th>Stock</th></tr></thead>
              <tbody>
                {bajos.map((p) => (
                  <tr key={p.id}><td>{p.sku}</td><td>{p.nombre}</td><td>{p.talla}</td><td>{p.color}</td><td><span className="badge warn">{p.stock}</span></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

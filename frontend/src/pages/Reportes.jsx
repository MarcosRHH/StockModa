import { useState } from 'react';
import { FileDown } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { descargar } from '../api.js';
import Graficos from '../components/Graficos.jsx';

export default function Reportes() {
  const { productos, categorias, notify } = useApp();
  const [rango, setRango] = useState({ desde: '', hasta: '' });
  const [err, setErr] = useState({});
  const activos = productos.filter((p) => p.activo);
  const nombreCat = (id) => categorias.find((c) => c.id === id)?.nombre || '-';
  const valorTotal = activos.reduce((s, p) => s + p.precio * p.stock, 0);

  // Los PDF los genera el backend (pdfkit); las fechas las valida el backend.
  const bajar = async (path, nombre) => {
    setErr({});
    try {
      await descargar(path, nombre);
    } catch (e) {
      if (Object.keys(e.errors || {}).length) setErr(e.errors);
      else notify(e.message, 'error');
    }
  };
  const ventasPath = () => {
    const q = new URLSearchParams();
    if (rango.desde) q.set('desde', rango.desde);
    if (rango.hasta) q.set('hasta', rango.hasta);
    return `/reportes/ventas${q.toString() ? `?${q}` : ''}`;
  };

  return (
    <>
      <div className="page-head">
        <h2>Reportes y estadísticas</h2>
        <button className="btn primary" onClick={() => bajar('/reportes/stock', 'reporte-stock.pdf')}>
          <FileDown size={16} /> PDF de stock
        </button>
      </div>

      <div className="card">
        <h3>Reporte de ventas en PDF</h3>
        <div className="form-grid">
          <div>
            <label>Desde</label>
            <input type="date" value={rango.desde} onChange={(e) => setRango({ ...rango, desde: e.target.value })} />
            {err.desde && <span className="error-text">{err.desde}</span>}
          </div>
          <div>
            <label>Hasta</label>
            <input type="date" value={rango.hasta} onChange={(e) => setRango({ ...rango, hasta: e.target.value })} />
            {err.hasta && <span className="error-text">{err.hasta}</span>}
          </div>
        </div>
        <button className="btn primary" style={{ marginTop: 14 }} onClick={() => bajar(ventasPath(), 'reporte-ventas.pdf')}>
          <FileDown size={16} /> Descargar PDF de ventas
        </button>
      </div>

      <div className="card">
        <h3>Stock actual — StockModa</h3>
        <p className="muted">Fecha: {new Date().toLocaleDateString('es-BO')}</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>SKU</th><th>Producto</th><th>Categoría</th><th>Talla</th><th>Color</th><th>Precio</th><th>Stock</th><th>Valor</th></tr></thead>
            <tbody>
              {activos.map((p) => (
                <tr key={p.id}>
                  <td>{p.sku}</td><td>{p.nombre}</td><td>{nombreCat(p.categoriaId)}</td><td>{p.talla}</td><td>{p.color}</td>
                  <td>Bs {p.precio}</td><td>{p.stock}</td><td>Bs {p.precio * p.stock}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan="7" className="right"><strong>Valor total del inventario</strong></td><td><strong>Bs {valorTotal}</strong></td></tr></tfoot>
          </table>
        </div>
      </div>
    </>
  );
}

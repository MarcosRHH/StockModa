import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { manejarError, num } from '../api.js';
import Modal from '../components/Modal.jsx';

export default function Ventas() {
  const { ventas, productos, registrarVenta, notify } = useApp();
  const [modal, setModal] = useState(null);
  const [err, setErr] = useState({});

  const disponibles = productos.filter((p) => p.activo && p.stock > 0);
  const nombre = (id) => {
    const p = productos.find((x) => x.id === id);
    return p ? `${p.nombre} (${p.talla}, ${p.color})` : '-';
  };

  const cambiar = (e) => setModal({ ...modal, [e.target.name]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    try {
      await registrarVenta({
        productoId: num(modal.productoId),
        cantidad: num(modal.cantidad),
        cliente: modal.cliente,
      });
      notify('Venta registrada y stock actualizado');
      setModal(null);
    } catch (error) {
      manejarError(error, setErr, notify);
    }
  };

  const total = ventas.reduce((s, v) => s + v.total, 0);

  return (
    <>
      <div className="page-head">
        <h2>Ventas</h2>
        <button className="btn primary" onClick={() => { setErr({}); setModal({ productoId: '', cantidad: 1, cliente: '' }); }}>+ Nueva venta</button>
      </div>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>#</th><th>Fecha</th><th>Cliente</th><th>Producto</th><th>Cant.</th><th>Total</th><th>Vendedor</th></tr></thead>
          <tbody>
            {[...ventas].reverse().map((v) => (
              <tr key={v.id}>
                <td>{v.id}</td><td>{v.fecha}</td><td>{v.cliente}</td><td>{nombre(v.productoId)}</td>
                <td>{v.cantidad}</td><td>Bs {v.total}</td><td>{v.vendedor}</td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan="5" className="right"><strong>Total</strong></td><td colSpan="2"><strong>Bs {total}</strong></td></tr></tfoot>
        </table>
      </div>

      {modal && (
        <Modal titulo="Nueva venta" onClose={() => setModal(null)}>
          <form onSubmit={guardar} noValidate>
            <label>Producto</label>
            <select name="productoId" value={modal.productoId} onChange={cambiar}>
              <option value="">Seleccione…</option>
              {disponibles.map((p) => <option key={p.id} value={p.id}>{p.nombre} · {p.talla} · {p.color} (stock {p.stock})</option>)}
            </select>
            {err.productoId && <span className="error-text">{err.productoId}</span>}
            <label>Cantidad</label>
            <input name="cantidad" type="number" value={modal.cantidad} onChange={cambiar} />
            {err.cantidad && <span className="error-text">{err.cantidad}</span>}
            <label>Cliente (opcional)</label>
            <input name="cliente" value={modal.cliente} onChange={cambiar} />
            <div className="right" style={{ marginTop: 14 }}>
              <button type="button" className="btn ghost" onClick={() => setModal(null)}>Cancelar</button>{' '}
              <button className="btn primary">Registrar venta</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

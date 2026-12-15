import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { manejarError } from '../api.js';
import Modal from '../components/Modal.jsx';

export default function Categorias() {
  const { categorias, guardarCategoria, bajaCategoria, reactivarCategoria, notify } = useApp();
  const [modal, setModal] = useState(null);
  const [err, setErr] = useState({});

  const cambiar = (e) => setModal({ ...modal, [e.target.name]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    try {
      await guardarCategoria({ nombre: modal.nombre, descripcion: modal.descripcion }, modal.id);
      notify(modal.id ? 'Categoría actualizada' : 'Categoría creada');
      setModal(null);
    } catch (error) {
      manejarError(error, setErr, notify);
    }
  };

  const cambiarEstado = async (c) => {
    try {
      if (c.activo) { await bajaCategoria(c.id); notify('Categoría dada de baja'); }
      else { await reactivarCategoria(c.id); notify('Categoría reactivada'); }
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  return (
    <>
      <div className="page-head">
        <h2>Categorías</h2>
        <button className="btn primary" onClick={() => { setErr({}); setModal({ nombre: '', descripcion: '' }); }}>+ Nueva categoría</button>
      </div>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Nombre</th><th>Descripción</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            {categorias.map((c) => (
              <tr key={c.id} className={c.activo ? '' : 'inactive'}>
                <td>{c.nombre}</td><td>{c.descripcion}</td>
                <td>{c.activo ? <span className="badge ok">Activa</span> : <span className="badge off">De baja</span>}</td>
                <td className="actions">
                  <button className="btn small" onClick={() => { setErr({}); setModal({ id: c.id, nombre: c.nombre, descripcion: c.descripcion || '' }); }}>Editar</button>
                  <button className={`btn small ${c.activo ? 'danger' : ''}`} onClick={() => cambiarEstado(c)}>
                    {c.activo ? 'Dar de baja' : 'Reactivar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal titulo={modal.id ? 'Editar categoría' : 'Nueva categoría'} onClose={() => setModal(null)}>
          <form onSubmit={guardar} noValidate>
            <label>Nombre</label>
            <input name="nombre" value={modal.nombre} onChange={cambiar} />
            {err.nombre && <span className="error-text">{err.nombre}</span>}
            <label>Descripción</label>
            <input name="descripcion" value={modal.descripcion} onChange={cambiar} />
            {err.descripcion && <span className="error-text">{err.descripcion}</span>}
            <div className="right" style={{ marginTop: 14 }}>
              <button type="button" className="btn ghost" onClick={() => setModal(null)}>Cancelar</button>{' '}
              <button className="btn primary">Guardar</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

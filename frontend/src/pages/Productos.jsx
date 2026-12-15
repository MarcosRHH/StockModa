import { useState, useEffect } from 'react';
import { LayoutGrid, List, Shirt } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { manejarError, num, urlImagen } from '../api.js';
import Modal from '../components/Modal.jsx';

const TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Única'];
const vacio = { sku: '', nombre: '', categoriaId: '', talla: '', color: '', precio: '', stock: '' };

function Foto({ producto, clase }) {
  const src = urlImagen(producto.imagen, clase === 'thumb' ? 120 : 500);
  return src
    ? <img className={clase} src={src} alt={producto.nombre} loading="lazy" />
    : <div className={`${clase} sin-foto`} aria-label="Sin foto"><Shirt size={clase === 'thumb' ? 18 : 48} /></div>;
}

export default function Productos() {
  const {
    productos, categorias, guardarProducto, bajaProducto, reactivarProducto,
    subirImagenProducto, quitarImagenProducto, notify,
  } = useApp();
  const [busca, setBusca] = useState('');
  const [verInactivos, setVerInactivos] = useState(false);
  const [vista, setVista] = useState('tabla'); // 'tabla' | 'catalogo'
  const [modal, setModal] = useState(null); // null | { form, id, imagen }
  const [archivo, setArchivo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [quitarFoto, setQuitarFoto] = useState(false);
  const [err, setErr] = useState({});

  const nombreCat = (id) => categorias.find((c) => c.id === id)?.nombre || '-';

  const lista = productos.filter(
    (p) =>
      (verInactivos || p.activo) &&
      (p.nombre + p.sku + p.color).toLowerCase().includes(busca.toLowerCase())
  );

  // Vista previa local del archivo elegido (el backend es quien valida tipo y tamaño)
  useEffect(() => {
    if (!archivo) { setPreview(null); return; }
    const url = URL.createObjectURL(archivo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [archivo]);

  const abrir = (datos) => { setErr({}); setArchivo(null); setQuitarFoto(false); setModal(datos); };
  const abrirNuevo = () => abrir({ form: vacio, id: null, imagen: null });
  const abrirEditar = (p) => abrir({ form: { ...p, categoriaId: String(p.categoriaId) }, id: p.id, imagen: p.imagen });
  const cambiar = (e) => setModal({ ...modal, form: { ...modal.form, [e.target.name]: e.target.value } });

  const guardar = async (e) => {
    e.preventDefault();
    const f = modal.form;
    // El frontend solo da formato; todas las validaciones las hace el backend (DTO / Multer).
    const datos = {
      sku: f.sku, nombre: f.nombre, categoriaId: num(f.categoriaId),
      talla: f.talla, color: f.color, precio: num(f.precio), stock: num(f.stock),
    };
    try {
      const prod = await guardarProducto(datos, modal.id);
      // Si la foto falla, el producto ya existe: el modal pasa a modo edición para reintentar sin duplicar
      setModal((m) => ({ ...m, id: prod.id, imagen: prod.imagen }));
      if (archivo) await subirImagenProducto(prod.id, archivo);
      else if (quitarFoto && prod.imagen) await quitarImagenProducto(prod.id);
      notify(modal.id ? 'Producto actualizado' : 'Producto creado');
      setModal(null);
    } catch (error) {
      manejarError(error, setErr, notify);
    }
  };

  const darBaja = async (p) => {
    try {
      if (p.activo) {
        if (!confirm(`¿Dar de baja "${p.nombre}"? (eliminación lógica, puede reactivarse)`)) return;
        await bajaProducto(p.id);
        notify('Producto dado de baja');
      } else {
        await reactivarProducto(p.id);
        notify('Producto reactivado');
      }
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const Acciones = ({ p }) => (
    <>
      <button className="btn small" onClick={() => abrirEditar(p)}>Editar</button>
      <button className={`btn small ${p.activo ? 'danger' : ''}`} onClick={() => darBaja(p)}>
        {p.activo ? 'Dar de baja' : 'Reactivar'}
      </button>
    </>
  );

  const f = modal?.form;
  const fotoActual = preview || (!quitarFoto && urlImagen(modal?.imagen, 200));
  return (
    <>
      <div className="page-head">
        <h2>Productos e inventario</h2>
        <button className="btn primary" onClick={abrirNuevo}>+ Nuevo producto</button>
      </div>

      <div className="toolbar">
        <input placeholder="Buscar por nombre, SKU o color…" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <label className="check">
          <input type="checkbox" checked={verInactivos} onChange={(e) => setVerInactivos(e.target.checked)} /> Mostrar dados de baja
        </label>
        <div className="view-toggle">
          <button className={`btn small ${vista === 'tabla' ? 'primary' : ''}`} onClick={() => setVista('tabla')} aria-label="Vista de tabla" title="Tabla"><List size={16} /></button>
          <button className={`btn small ${vista === 'catalogo' ? 'primary' : ''}`} onClick={() => setVista('catalogo')} aria-label="Vista de catálogo" title="Catálogo"><LayoutGrid size={16} /></button>
        </div>
      </div>

      {vista === 'tabla' ? (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr><th>Foto</th><th>SKU</th><th>Producto</th><th>Categoría</th><th>Talla</th><th>Color</th><th>Precio</th><th>Stock</th><th>Estado</th><th></th></tr>
            </thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p.id} className={p.activo ? '' : 'inactive'}>
                  <td><Foto producto={p} clase="thumb" /></td>
                  <td>{p.sku}</td><td>{p.nombre}</td><td>{nombreCat(p.categoriaId)}</td>
                  <td>{p.talla}</td><td>{p.color}</td><td>Bs {p.precio}</td>
                  <td><span className={`badge ${p.stock <= 5 ? 'warn' : 'ok'}`}>{p.stock}</span></td>
                  <td>{p.activo ? <span className="badge ok">Activo</span> : <span className="badge off">De baja</span>}</td>
                  <td className="actions"><Acciones p={p} /></td>
                </tr>
              ))}
              {lista.length === 0 && <tr><td colSpan="10" className="muted center">Sin resultados</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="catalogo">
          {lista.map((p) => (
            <div key={p.id} className={`card prod-card ${p.activo ? '' : 'inactive'}`}>
              <Foto producto={p} clase="foto" />
              <div className="prod-info">
                <strong>{p.nombre}</strong>
                <small className="muted">{p.sku}</small>
                <small>{nombreCat(p.categoriaId)} · Talla {p.talla} · {p.color}</small>
                <div className="prod-precio">
                  <span>Bs {p.precio}</span>
                  <span className={`badge ${p.stock <= 5 ? 'warn' : 'ok'}`}>Stock {p.stock}</span>
                </div>
                {!p.activo && <span className="badge off">De baja</span>}
              </div>
              <div className="actions"><Acciones p={p} /></div>
            </div>
          ))}
          {lista.length === 0 && <p className="muted">Sin resultados</p>}
        </div>
      )}

      {modal && (
        <Modal titulo={modal.id ? 'Editar producto' : 'Nuevo producto'} onClose={() => setModal(null)}>
          <form onSubmit={guardar} noValidate className="form-grid">
            <div>
              <label>SKU</label>
              <input name="sku" value={f.sku} onChange={cambiar} />
              {err.sku && <span className="error-text">{err.sku}</span>}
            </div>
            <div>
              <label>Nombre</label>
              <input name="nombre" value={f.nombre} onChange={cambiar} />
              {err.nombre && <span className="error-text">{err.nombre}</span>}
            </div>
            <div>
              <label>Categoría</label>
              <select name="categoriaId" value={f.categoriaId} onChange={cambiar}>
                <option value="">Seleccione…</option>
                {categorias.filter((c) => c.activo).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
              {err.categoriaId && <span className="error-text">{err.categoriaId}</span>}
            </div>
            <div>
              <label>Talla</label>
              <select name="talla" value={f.talla} onChange={cambiar}>
                <option value="">Seleccione…</option>
                {TALLAS.map((t) => <option key={t}>{t}</option>)}
              </select>
              {err.talla && <span className="error-text">{err.talla}</span>}
            </div>
            <div>
              <label>Color</label>
              <input name="color" value={f.color} onChange={cambiar} />
              {err.color && <span className="error-text">{err.color}</span>}
            </div>
            <div>
              <label>Precio (Bs)</label>
              <input name="precio" type="number" step="0.01" value={f.precio} onChange={cambiar} />
              {err.precio && <span className="error-text">{err.precio}</span>}
            </div>
            <div>
              <label>Stock</label>
              <input name="stock" type="number" value={f.stock} onChange={cambiar} />
              {err.stock && <span className="error-text">{err.stock}</span>}
            </div>

            <div className="full foto-input">
              <label>Foto del producto (JPG, PNG o WEBP, máx. 2 MB)</label>
              <div className="foto-fila">
                {fotoActual
                  ? <img className="preview" src={fotoActual} alt="Vista previa" />
                  : <div className="preview sin-foto"><Shirt size={30} /></div>}
                <div className="foto-acciones">
                  <input type="file" accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => { setArchivo(e.target.files[0] || null); setQuitarFoto(false); }} />
                  {modal.imagen && !archivo && (
                    <label className="check">
                      <input type="checkbox" checked={quitarFoto} onChange={(e) => setQuitarFoto(e.target.checked)} /> Quitar foto actual
                    </label>
                  )}
                </div>
              </div>
              {err.imagen && <span className="error-text">{err.imagen}</span>}
            </div>

            <div className="full right">
              <button type="button" className="btn ghost" onClick={() => setModal(null)}>Cancelar</button>{' '}
              <button className="btn primary">Guardar</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

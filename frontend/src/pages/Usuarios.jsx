import { useApp } from '../context/AppContext.jsx';

export default function Usuarios() {
  const { usuarios, toggleUsuario, user, notify } = useApp();
  return (
    <>
      <div className="page-head"><h2>Usuarios</h2></div>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Nombre</th><th>Usuario</th><th>Rol</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className={u.activo ? '' : 'inactive'}>
                <td>{u.nombre}</td><td>{u.usuario}</td>
                <td><span className="badge info">{u.rol}</span></td>
                <td>{u.activo ? <span className="badge ok">Activo</span> : <span className="badge off">Deshabilitado</span>}</td>
                <td className="actions">
                  {u.id !== user.id && (
                    <button className={`btn small ${u.activo ? 'danger' : ''}`} onClick={async () => { try { await toggleUsuario(u.id); notify('Estado de usuario actualizado'); } catch (e) { notify(e.message, 'error'); } }}>
                      {u.activo ? 'Deshabilitar' : 'Habilitar'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

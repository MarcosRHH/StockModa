import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../api.js';
import { useApp } from '../context/AppContext.jsx';

export default function Accesos() {
  const { notify } = useApp();
  const [accesos, setAccesos] = useState([]);

  const cargar = () => api('/accesos').then(setAccesos).catch((e) => notify(e.message, 'error'));
  useEffect(() => { cargar(); }, []);

  return (
    <>
      <div className="page-head">
        <h2>Log de accesos</h2>
        <button className="btn" onClick={cargar}><RefreshCw size={16} /> Actualizar</button>
      </div>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Evento</th><th>IP</th><th>Navegador</th></tr></thead>
          <tbody>
            {accesos.map((a) => (
              <tr key={a.id}>
                <td>{new Date(a.fecha).toLocaleString('es-BO')}</td>
                <td>{a.usuario}</td>
                <td><span className={`badge ${a.evento === 'ingreso' ? 'ok' : 'off'}`}>{a.evento}</span></td>
                <td>{a.ip}</td><td>{a.navegador}</td>
              </tr>
            ))}
            {accesos.length === 0 && <tr><td colSpan="5" className="muted center">Sin registros</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

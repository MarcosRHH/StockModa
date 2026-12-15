import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, manejarError } from '../api.js';
import { useApp } from '../context/AppContext.jsx';

export default function Recuperar() {
  const { notify } = useApp();
  const [email, setEmail] = useState('');
  const [err, setErr] = useState({});
  const [resp, setResp] = useState(null);

  const enviar = async (e) => {
    e.preventDefault();
    setErr({}); setResp(null);
    try {
      setResp(await api('/auth/forgot-password', { method: 'POST', body: { email } }));
    } catch (error) {
      manejarError(error, setErr, notify);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth" onSubmit={enviar} noValidate>
        <h1>Recuperar contraseña</h1>
        <p className="muted">Ingrese su correo y le enviaremos un enlace temporal (válido por 15 minutos).</p>

        <label>Correo electrónico</label>
        <input name="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        {err.email && <span className="error-text">{err.email}</span>}

        <button className="btn primary block">Enviar enlace</button>

        {resp && <div className="alert ok">{resp.message}</div>}
        {resp?.enlaceDemo && (
          <p className="hint">
            Modo desarrollo (sin correo configurado):<br />
            <a href={resp.enlaceDemo}>Abrir enlace de recuperación</a>
          </p>
        )}
        <p className="muted center"><Link to="/login">Volver al inicio de sesión</Link></p>
      </form>
    </div>
  );
}

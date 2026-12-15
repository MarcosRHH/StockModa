import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, manejarError } from '../api.js';
import { useApp } from '../context/AppContext.jsx';
import PasswordInput from '../components/passwordInput.jsx';
import PasswordStrength from '../components/PasswordStrength.jsx';

export default function Restablecer() {
  const { notify } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [f, setF] = useState({ password: '', confirmar: '' });
  const [err, setErr] = useState({});

  const cambiar = (e) => setF({ ...f, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    try {
      const r = await api('/auth/reset-password', { method: 'POST', body: { token, ...f } });
      notify(r.message);
      navigate('/login');
    } catch (error) {
      manejarError(error, setErr, notify);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth" onSubmit={enviar} noValidate>
        <h1>Nueva contraseña</h1>
        {err.token && <div className="alert error">{err.token} <Link to="/recuperar">Solicitar otro enlace</Link></div>}

        <label>Nueva contraseña</label>
        <PasswordInput name="password" value={f.password} onChange={cambiar} autoComplete="new-password" />
        <PasswordStrength password={f.password} />
        {err.password && <span className="error-text">{err.password}</span>}

        <label>Confirmar contraseña</label>
        <PasswordInput name="confirmar" value={f.confirmar} onChange={cambiar} autoComplete="new-password" />
        {err.confirmar && <span className="error-text">{err.confirmar}</span>}

        <button className="btn primary block">Guardar contraseña</button>
        <p className="muted center"><Link to="/login">Volver al inicio de sesión</Link></p>
      </form>
    </div>
  );
}

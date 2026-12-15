import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { manejarError } from '../api.js';
import PasswordInput from '../components/passwordInput.jsx';
import PasswordStrength from '../components/PasswordStrength.jsx';

export default function Register() {
  const { registrar, notify } = useApp();
  const navigate = useNavigate();
  const [f, setF] = useState({ nombre: '', usuario: '', email: '', password: '', confirmar: '' });
  const [err, setErr] = useState({});

  const cambiar = (e) => setF({ ...f, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    try {
      await registrar(f);
      notify('Cuenta creada. Ya puede iniciar sesión');
      navigate('/login');
    } catch (error) {
      manejarError(error, setErr, notify);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth" onSubmit={enviar} noValidate>
        <h1>Crear cuenta</h1>
        <label>Nombre completo</label>
        <input name="nombre" value={f.nombre} onChange={cambiar} />
        {err.nombre && <span className="error-text">{err.nombre}</span>}

        <label>Usuario</label>
        <input name="usuario" value={f.usuario} onChange={cambiar} autoComplete="username" />
        {err.usuario && <span className="error-text">{err.usuario}</span>}

        <label>Correo electrónico</label>
        <input name="email" value={f.email} onChange={cambiar} autoComplete="email" />
        {err.email && <span className="error-text">{err.email}</span>}

        <label>Contraseña</label>
        <PasswordInput name="password" value={f.password} onChange={cambiar} autoComplete="new-password" />
        <PasswordStrength password={f.password} />
        {err.password && <span className="error-text">{err.password}</span>}

        <label>Confirmar contraseña</label>
        <PasswordInput name="confirmar" value={f.confirmar} onChange={cambiar} autoComplete="new-password" />
        {err.confirmar && <span className="error-text">{err.confirmar}</span>}

        <button className="btn primary block">Registrarme</button>
        <p className="muted center"><Link to="/login">Volver al inicio de sesión</Link></p>
      </form>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { RefreshCw } from 'lucide-react';
import { api } from '../api.js';
import PasswordInput from '../components/passwordInput.jsx';

export default function Login() {
  const { login, user } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ usuario: '', password: '', captchaRespuesta: '' });
  const [captcha, setCaptcha] = useState({ captchaId: '', svg: '' });
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');
  const [restante, setRestante] = useState(0);
  const bloqueado = restante > 0;

  const cargarCaptcha = async () => {
    try { setCaptcha(await api('/auth/captcha')); }
    catch (e) { setMensaje(e.message); }
  };

  useEffect(() => { if (user) navigate('/'); }, [user]);
  useEffect(() => { cargarCaptcha(); }, []);
  useEffect(() => {
    if (restante <= 0) return;
    const t = setTimeout(() => setRestante((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [restante]);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    if (bloqueado) return;
    setErrores({}); setMensaje('');
    try {
      await login({ ...form, captchaId: captcha.captchaId });
      navigate('/');
    } catch (err) {
      setErrores(err.errors || {});
      if (err.body?.segundosRestantes) setRestante(err.body.segundosRestantes);
      else if (!Object.keys(err.errors || {}).length) setMensaje(err.message);
      setForm((f) => ({ ...f, password: '', captchaRespuesta: '' }));
      cargarCaptcha();
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth" onSubmit={enviar} noValidate>
        <h1><img src="/assets/images/logo.png" width="130" height="70" alt="StockModa" /></h1>
        <p className="muted">Control de inventarios para venta de ropa</p>

        {bloqueado && <div className="alert error">Demasiados intentos fallidos. Acceso bloqueado por {restante} s.</div>}
        {mensaje && !bloqueado && <div className="alert error">{mensaje}</div>}

        <label>Usuario</label>
        <input name="usuario" value={form.usuario} onChange={cambiar} disabled={bloqueado} autoComplete="username" />
        {errores.usuario && <span className="error-text">{errores.usuario}</span>}

        <label>Contraseña</label>
        <PasswordInput name="password" value={form.password} onChange={cambiar}
          disabled={bloqueado} autoComplete="current-password" />
        {errores.password && <span className="error-text">{errores.password}</span>}

        <label>Escriba el texto de la imagen</label>
        <div className="captcha-box">
          {captcha.svg
            ? <img src={`data:image/svg+xml;utf8,${encodeURIComponent(captcha.svg)}`} alt="CAPTCHA" width="150" height="50" />
            : <span className="muted">Cargando…</span>}
          <button type="button" className="btn small" onClick={cargarCaptcha} disabled={bloqueado}
            title="Otra imagen" aria-label="Cargar otra imagen"><RefreshCw size={16} /></button>
        </div>
        <input name="captchaRespuesta" value={form.captchaRespuesta} onChange={cambiar} disabled={bloqueado}
          autoComplete="off" autoCapitalize="off" spellCheck={false} />
        {(errores.captchaRespuesta || errores.captchaId) && (
          <span className="error-text">{errores.captchaRespuesta || errores.captchaId}</span>
        )}

        <button className="btn primary block" disabled={bloqueado}>Ingresar</button>
        <p className="muted center">
          <Link to="/registro">Crear cuenta</Link> · <Link to="/recuperar">¿Olvidó su contraseña?</Link>
        </p>
      </form>
    </div>
  );
}

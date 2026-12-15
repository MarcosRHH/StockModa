import { useEffect, useState } from 'react';
import { api } from '../api.js';

// El nivel (débil / intermedia / fuerte) lo calcula el backend.
export default function PasswordStrength({ password }) {
  const [nivel, setNivel] = useState('');

  useEffect(() => {
    if (!password) { setNivel(''); return; }
    const t = setTimeout(async () => {
      try {
        const r = await api('/auth/password-strength', { method: 'POST', body: { password } });
        setNivel(r.nivel);
      } catch { setNivel(''); }
    }, 300);
    return () => clearTimeout(t);
  }, [password]);

  if (!nivel) return null;
  const clase = nivel === 'débil' ? 'debil' : nivel === 'intermedia' ? 'medio' : 'fuerte';
  const ancho = nivel === 'débil' ? '33%' : nivel === 'intermedia' ? '66%' : '100%';
  return (
    <div className="strength">
      <div className="bar"><div className={`fill ${clase}`} style={{ width: ancho }} /></div>
      <small>Contraseña {nivel}</small>
    </div>
  );
}

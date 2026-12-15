import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';


export default function PasswordInput({ name, value, onChange, disabled, autoComplete }) {
  const [ver, setVer] = useState(false);

  return (
    <div className="pw-field">
      <input
        type={ver ? 'text' : 'password'}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        autoComplete={autoComplete}
      />
      <button
        type="button"
        className="pw-toggle"
        onClick={() => setVer(!ver)}
        disabled={disabled}
        aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {ver ? <EyeOff /> : <Eye />}
      </button>
    </div>
  );
}
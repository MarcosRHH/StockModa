import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import {
  LayoutDashboard,
  Shirt,
  Tag,
  Receipt,
  FileText,
  Users,
  ShieldCheck,
  SquareArrowRightExit,
} from 'lucide-react';

const items = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/productos', label: 'Productos', icon: Shirt },
  { to: '/categorias', label: 'Categorías', icon: Tag },
  { to: '/ventas', label: 'Ventas', icon: Receipt },
  { to: '/reportes', label: 'Reportes', icon: FileText },
  { to: '/usuarios', label: 'Usuarios', icon: Users, soloAdmin: true },
  { to: '/accesos', label: 'Accesos', icon: ShieldCheck, soloAdmin: true },
];

export default function Layout() {
  const { user, logout } = useApp();
  const [abierto, setAbierto] = useState(false);
  const navigate = useNavigate();

  const salir = async () => {
    await logout(); // el backend registra la salida en el log de accesos
    navigate('/login');
  };

  return (
    <div className="app">
      <header className="topnav no-print">
        <div className="brand"><img src="/assets/images/logo.png" width="130" height="70" alt="StockModa" /></div>
        <button className="burger" onClick={() => setAbierto(!abierto)} aria-label="Menú">
          {abierto ? '✕' : '☰'}
        </button>

        <div className={`menu ${abierto ? 'open' : ''}`}>
          <nav>
            {items
              .filter((i) => !i.soloAdmin || user?.rol === 'admin')
              .map((i) => {
                const Icon = i.icon;
                return (
                  <NavLink
                    key={i.to}
                    to={i.to}
                    end={i.to === '/'}
                    onClick={() => setAbierto(false)}
                    className={({ isActive }) => (isActive ? 'active' : '')}
                  >
                    {Icon && <Icon size={18} aria-hidden="true" />}
                    <span>{i.label}</span>
                  </NavLink>
                );
              })}
          </nav>
          <div className="userbox">
            <div>
              <strong>{user?.nombre}</strong>
            </div>
            <button className="btn ghost" onClick={salir} aria-label="Cerrar sesión" title="Cerrar sesión">
              <SquareArrowRightExit />
            </button>
          </div>
        </div>
      </header>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
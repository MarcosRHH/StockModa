import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api, setToken, hayToken, setOnUnauthorized } from '../api.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const userGuardado = () => {
  try { return JSON.parse(sessionStorage.getItem('user')); } catch { return null; }
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(userGuardado);
  const [usuarios, setUsuarios] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [toast, setToast] = useState(null);

  const notify = useCallback((msg, tipo = 'ok') => {
    setToast({ msg, tipo });
    setTimeout(() => setToast(null), 2800);
  }, []);

  const limpiarSesion = useCallback(() => {
    setToken('');
    sessionStorage.removeItem('user');
    setUser(null);
    setUsuarios([]); setCategorias([]); setProductos([]); setVentas([]);
  }, []);

  /** Cierra sesión: el backend registra la salida en el log de accesos. */
  const logout = useCallback(async () => {
    try { if (hayToken()) await api('/auth/logout', { method: 'POST' }); } catch { /* ya expiró */ }
    limpiarSesion();
  }, [limpiarSesion]);

  useEffect(() => { setOnUnauthorized(limpiarSesion); }, [limpiarSesion]);

  const cargar = useCallback(async (u) => {
    const [c, p, v] = await Promise.all([api('/categorias'), api('/productos'), api('/ventas')]);
    setCategorias(c); setProductos(p); setVentas(v);
    if (u?.rol === 'admin') setUsuarios(await api('/usuarios'));
  }, []);

  useEffect(() => {
    if (user) cargar(user).catch((e) => notify(e.message, 'error'));
  }, [user?.id]);

  // ---- Auth ----
  const login = async (datos) => {
    const r = await api('/auth/login', { method: 'POST', body: datos });
    setToken(r.token);
    sessionStorage.setItem('user', JSON.stringify(r.user));
    setUser(r.user);
  };
  const registrar = (datos) => api('/auth/register', { method: 'POST', body: datos });

  // ---- Usuarios ----
  const toggleUsuario = async (id) => {
    const u = await api(`/usuarios/${id}/estado`, { method: 'PATCH' });
    setUsuarios((prev) => prev.map((x) => (x.id === id ? u : x)));
  };

  // ---- Categorías ----
  const reemplazar = (setter) => (item) => {
    setter((prev) => (prev.some((x) => x.id === item.id) ? prev.map((x) => (x.id === item.id ? item : x)) : [...prev, item]));
    return item;
  };
  const upCat = reemplazar(setCategorias);
  const upProd = reemplazar(setProductos);

  const guardarCategoria = async (datos, id) =>
    upCat(await api(id ? `/categorias/${id}` : '/categorias', { method: id ? 'PATCH' : 'POST', body: datos }));
  const bajaCategoria = async (id) => upCat(await api(`/categorias/${id}`, { method: 'DELETE' }));
  const reactivarCategoria = async (id) => upCat(await api(`/categorias/${id}/reactivar`, { method: 'PATCH' }));

  // ---- Productos (eliminación lógica + foto con Multer en el backend) ----
  const guardarProducto = async (datos, id) =>
    upProd(await api(id ? `/productos/${id}` : '/productos', { method: id ? 'PATCH' : 'POST', body: datos }));
  const bajaProducto = async (id) => upProd(await api(`/productos/${id}`, { method: 'DELETE' }));
  const reactivarProducto = async (id) => upProd(await api(`/productos/${id}/reactivar`, { method: 'PATCH' }));
  const subirImagenProducto = async (id, archivo) => {
    const form = new FormData();
    form.append('imagen', archivo);
    return upProd(await api(`/productos/${id}/imagen`, { method: 'POST', body: form }));
  };
  const quitarImagenProducto = async (id) => upProd(await api(`/productos/${id}/imagen`, { method: 'DELETE' }));

  // ---- Ventas (el backend descuenta el stock) ----
  const registrarVenta = async (datos) => {
    await api('/ventas', { method: 'POST', body: datos });
    const [p, v] = await Promise.all([api('/productos'), api('/ventas')]);
    setProductos(p); setVentas(v);
  };

  const value = {
    user, login, logout, registrar,
    usuarios, toggleUsuario,
    categorias, guardarCategoria, bajaCategoria, reactivarCategoria,
    productos, guardarProducto, bajaProducto, reactivarProducto, subirImagenProducto, quitarImagenProducto,
    ventas, registrarVenta,
    toast, notify,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

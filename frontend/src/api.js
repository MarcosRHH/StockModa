// Cliente HTTP del backend NestJS. El frontend NO valida: muestra los errores que devuelve la API (DTO).
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

let token = sessionStorage.getItem('token') || '';
let onUnauthorized = () => {};

export const setToken = (t) => {
  token = t || '';
  if (t) sessionStorage.setItem('token', t);
  else sessionStorage.removeItem('token');
};
export const hayToken = () => !!token;
export const setOnUnauthorized = (fn) => { onUnauthorized = fn; };

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.message || 'Error inesperado');
    this.status = status;
    this.errors = body?.errors || {}; // { campo: 'mensaje' }
    this.body = body || {};
  }
}

async function pedir(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const esForm = body instanceof FormData;
  if (body !== undefined && !esForm) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : esForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, { message: 'No se pudo conectar con el servidor' });
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    if (res.status === 401 && token) onUnauthorized();
    throw new ApiError(res.status, data);
  }
  return res;
}

export async function api(path, opciones) {
  const res = await pedir(path, opciones);
  return res.json().catch(() => null);
}

/** Descarga un archivo (PDF) enviando el token de sesión. */
export async function descargar(path, nombre) {
  const res = await pedir(path);
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * URL de una foto guardada en Cloudinary (o null).
 * Con `ancho`, Cloudinary entrega una versión reducida y optimizada (formato y calidad automáticos),
 * por ejemplo .../image/upload/f_auto,q_auto,w_400/... — así las miniaturas pesan muy poco.
 */
export const urlImagen = (url, ancho) => {
  if (!url) return null;
  if (!ancho || !url.includes('/image/upload/')) return url;
  return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${ancho}/`);
};

/** Convierte el texto de un input numérico en número (o null si está vacío). No valida. */
export const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

/** Pone los errores por campo en el formulario; si no hay, muestra un aviso general. */
export function manejarError(e, setErr, notify) {
  const errors = e?.errors || {};
  setErr(errors);
  if (!Object.keys(errors).length) notify(e?.message || 'Error inesperado', 'error');
}

/** Resume el User-Agent: "Chrome · Windows" */
export function resumirNavegador(ua: string): string {
  if (!ua) return 'Desconocido';
  const nav = /Edg\//.test(ua) ? 'Edge'
    : /OPR\//.test(ua) ? 'Opera'
    : /Firefox\//.test(ua) ? 'Firefox'
    : /Chrome\//.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari' : 'Otro';
  const so = /Windows/.test(ua) ? 'Windows'
    : /Android/.test(ua) ? 'Android'
    : /iPhone|iPad/.test(ua) ? 'iOS'
    : /Mac OS X/.test(ua) ? 'macOS'
    : /Linux/.test(ua) ? 'Linux' : 'Otro';
  return `${nav} · ${so}`;
}

/** IP y navegador de la petición (detrás de proxy: TRUST_PROXY=true). */
export function contextoDe(req: any) {
  const ip = String(req.ip || req.socket?.remoteAddress || '')
    .replace('::ffff:', '')
    .replace('::1', '127.0.0.1');
  return { ip, navegador: resumirNavegador(req.headers?.['user-agent'] || '') };
}
export type ContextoPeticion = ReturnType<typeof contextoDe>;

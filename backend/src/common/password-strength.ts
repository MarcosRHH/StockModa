export type NivelPassword = '' | 'débil' | 'intermedia' | 'fuerte';

/** Clasifica una contraseña como débil, intermedia o fuerte. */
export function evaluarPassword(pw: string): { nivel: NivelPassword; puntos: number } {
  if (!pw) return { nivel: '', puntos: 0 };
  let puntos = 0;
  if (pw.length >= 8) puntos++;
  if (pw.length >= 12) puntos++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) puntos++;
  if (/\d/.test(pw)) puntos++;
  if (/[^A-Za-z0-9]/.test(pw)) puntos++;
  if (pw.length < 8 || puntos <= 2) return { nivel: 'débil', puntos };
  if (puntos <= 4) return { nivel: 'intermedia', puntos };
  return { nivel: 'fuerte', puntos };
}

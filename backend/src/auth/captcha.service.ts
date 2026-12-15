import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import * as svgCaptcha from 'svg-captcha';

/** CAPTCHA de texto: imagen SVG con letras deformadas y ruido, generada en el servidor. */
@Injectable()
export class CaptchaService {
  private readonly pendientes = new Map<string, { respuesta: string; svg: string; expira: number }>();
  private readonly VIDA_MS = 2 * 60 * 1000;

  generar() {
    this.limpiar();
    const c = svgCaptcha.create({
      size: 5,                    // 5 caracteres
      noise: 2,                   // líneas de ruido
      color: false,               // texto gris: se lee mejor
      ignoreChars: '0oO1ilI',     // evita caracteres que se confunden
      width: 150,
      height: 50,
      fontSize: 52,
    });
    const id = randomUUID();
    // El texto correcto se queda en el servidor; al navegador solo viaja la imagen.
    this.pendientes.set(id, { respuesta: c.text.toLowerCase(), svg: c.data, expira: Date.now() + this.VIDA_MS });
    return { captchaId: id, svg: c.data, imagenUrl: `/auth/captcha/${id}/imagen` };
  }

  /** La imagen de un CAPTCHA vigente (útil para verla en el navegador al probar con Swagger). */
  imagen(id: string): string | null {
    const c = this.pendientes.get(id);
    return c && c.expira > Date.now() ? c.svg : null;
  }

  /** Cada CAPTCHA es de un solo uso: se borra al validar, acierte o no. No distingue mayúsculas. */
  validar(id: string, respuesta: string): boolean {
    const c = this.pendientes.get(id);
    this.pendientes.delete(id);
    return !!c && c.expira > Date.now() && String(respuesta).trim().toLowerCase() === c.respuesta;
  }

  private limpiar() {
    const ahora = Date.now();
    for (const [k, v] of this.pendientes) if (v.expira < ahora) this.pendientes.delete(k);
  }
}

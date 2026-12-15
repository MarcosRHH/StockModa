import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

/** Envía correos por SMTP si hay SMTP_HOST; si no, escribe el mensaje en la consola (desarrollo). */
@Injectable()
export class MailService {
  private readonly log = new Logger('Mail');

  async enviar(para: string, asunto: string, texto: string) {
    if (!process.env.SMTP_HOST) {
      this.log.warn(`(sin SMTP) Correo para ${para}\n${asunto}\n${texto}`);
      return;
    }
    try {
      const port = Number(process.env.SMTP_PORT || 587);
      const t = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      });
      await t.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: para, subject: asunto, text: texto });
    } catch (e) {
      this.log.error(`No se pudo enviar el correo a ${para}: ${(e as Error).message}`);
    }
  }
}

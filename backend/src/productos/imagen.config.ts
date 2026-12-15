import { BadRequestException } from '@nestjs/common';
import { memoryStorage } from 'multer';
import { extname } from 'path';

export const MAX_IMAGEN_BYTES = 2 * 1024 * 1024; // 2 MB

const MIMES = ['image/jpeg', 'image/png', 'image/webp'];
const EXTS = ['.jpg', '.jpeg', '.png', '.webp'];

/**
 * Opciones de Multer. Multer recibe el archivo del formulario y lo deja en memoria (file.buffer);
 * de ahí se valida y se envía a Cloudinary. Nada se guarda en el disco del servidor.
 */
export const imagenMulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: MAX_IMAGEN_BYTES, files: 1 },
  fileFilter: (_req: any, file: Express.Multer.File, cb: (e: Error | null, ok: boolean) => void) => {
    const ok = MIMES.includes(file.mimetype) && EXTS.includes(extname(file.originalname).toLowerCase());
    if (!ok) {
      return cb(
        new BadRequestException({
          message: 'Datos inválidos',
          errors: { imagen: 'Solo se permiten imágenes JPG, PNG o WEBP' },
        }),
        false,
      );
    }
    cb(null, true);
  },
};

/** Verifica los primeros bytes (el mimetype que declara el cliente se puede falsificar). */
export function esImagenReal(b: Buffer): boolean {
  if (!b || b.length < 12) return false;
  const jpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const png = b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp = b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP';
  return jpg || png || webp;
}

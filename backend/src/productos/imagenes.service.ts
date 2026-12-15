import { BadGatewayException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';

/** Guarda y borra las fotos en Cloudinary. */
@Injectable()
export class ImagenesService {
  private readonly log = new Logger('Cloudinary');
  private readonly configurado: boolean;

  constructor() {
    const url = process.env.CLOUDINARY_URL; // cloudinary://API_KEY:API_SECRET@CLOUD_NAME
    if (url) {
      try {
        const u = new URL(url);
        cloudinary.config({
          cloud_name: u.hostname,
          api_key: decodeURIComponent(u.username),
          api_secret: decodeURIComponent(u.password),
          secure: true,
        });
        this.configurado = !!(u.hostname && u.username && u.password);
      } catch {
        this.configurado = false;
      }
    } else if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
      });
      this.configurado = true;
    } else {
      this.configurado = false;
    }
    if (!this.configurado) {
      this.log.warn('Cloudinary no está configurado (CLOUDINARY_URL). Subir fotos devolverá un error 503.');
    }
  }

  /** Sube la imagen (que Multer dejó en memoria) y devuelve su URL pública y su identificador. */
  subir(buffer: Buffer): Promise<{ url: string; publicId: string }> {
    if (!this.configurado) {
      throw new ServiceUnavailableException({
        message: 'Servicio de imágenes no disponible',
        errors: { imagen: 'El almacenamiento de imágenes (Cloudinary) no está configurado en el servidor' },
      });
    }
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: process.env.CLOUDINARY_FOLDER || 'stockmoda/productos',
          resource_type: 'image',
          // La foto se guarda ya reducida: máximo 1200 px por lado
          transformation: [{ width: 1200, height: 1200, crop: 'limit' }],
        },
        (err, res) => {
          if (err || !res) {
            this.log.error(`No se pudo subir la imagen: ${err?.message ?? 'sin respuesta'}`);
            return reject(
              new BadGatewayException({
                message: 'No se pudo guardar la imagen',
                errors: { imagen: 'No se pudo subir la imagen al servicio de almacenamiento. Intente de nuevo' },
              }),
            );
          }
          resolve({ url: res.secure_url, publicId: res.public_id });
        },
      );
      stream.end(buffer);
    });
  }

  /** Borra la foto de Cloudinary. Si falla, solo se registra: no debe romper la operación del usuario. */
  async borrar(publicId: string | null) {
    if (!publicId || !this.configurado) return;
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    } catch (e) {
      this.log.warn(`No se pudo borrar ${publicId}: ${(e as Error).message}`);
    }
  }
}

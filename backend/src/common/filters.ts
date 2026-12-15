import { ArgumentsHost, Catch, ExceptionFilter, PayloadTooLargeException } from '@nestjs/common';

/** Multer lanza 413 si el archivo es muy grande: lo devolvemos con el formato de errores por campo. */
@Catch(PayloadTooLargeException)
export class ArchivoGrandeFilter implements ExceptionFilter {
  catch(_e: PayloadTooLargeException, host: ArgumentsHost) {
    host.switchToHttp().getResponse().status(400).json({
      statusCode: 400,
      message: 'Datos inválidos',
      errors: { imagen: 'La imagen no puede superar 2 MB' },
    });
  }
}

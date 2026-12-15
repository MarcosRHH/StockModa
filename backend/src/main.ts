import 'dotenv/config'; // debe ir primero: carga el archivo .env
import 'reflect-metadata';
import { BadRequestException, ValidationError, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ArchivoGrandeFilter } from './common/filters';

/** Convierte los errores de class-validator en { campo: "mensaje" } */
function aplanar(errs: ValidationError[], prefijo = '', out: Record<string, string> = {}) {
  for (const e of errs) {
    const campo = prefijo ? `${prefijo}.${e.property}` : e.property;
    if (e.constraints) {
      out[campo] = e.constraints.whitelistValidation
        ? 'Campo no permitido'
        : Object.values(e.constraints)[0];
    }
    if (e.children?.length) aplanar(e.children, campo, out);
  }
  return out;
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  if (process.env.TRUST_PROXY === 'true') app.set('trust proxy', 1); // detrás de nginx/ingress
  app.enableCors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true });

  app.useGlobalFilters(new ArchivoGrandeFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: true,
      exceptionFactory: (errs) =>
        new BadRequestException({ message: 'Datos inválidos', errors: aplanar(errs) }),
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('StockModa API')
    .setDescription('Control de inventarios para venta de ropa')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`API:     http://localhost:${port}`);
  console.log(`Swagger: http://localhost:${port}/docs`);
}
bootstrap();

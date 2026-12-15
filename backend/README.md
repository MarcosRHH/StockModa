# StockModa — Backend (NestJS)

API REST para el control de inventarios de una tienda de ropa. **NestJS + PostgreSQL + Multer + Cloudinary.**
**Todas las validaciones se hacen en el backend** con DTOs (`class-validator` + `class-transformer`) y Multer para las fotos.

## Requisitos

1. **PostgreSQL.** La forma más simple es con Docker, desde la carpeta raíz del proyecto:
   ```bash
   docker compose up -d db
   ```
   (o una base en la nube como Neon o Supabase: poner su `DATABASE_URL` en `.env`).
2. **Cuenta gratuita de Cloudinary** para las fotos (ver más abajo).

## Ejecutar

```bash
npm install
cp .env.example .env     # completar CLOUDINARY_URL (y la conexión a la base si no usas la de Docker)
npm run start:dev
```

- API: http://localhost:3000 · Swagger: http://localhost:3000/docs
- Al primer arranque se crean las tablas y se cargan datos de ejemplo.
- Usuarios: `admin / Admin#2026` y `vendedor / Vende#2026`.
- `.env` contiene credenciales: **no se sube a GitHub** (ya está en `.gitignore`).

## Validaciones (DTO)

1. `main.ts` registra un `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`).
2. Cada endpoint recibe un DTO con decoradores (`@MinLength`, `@IsInt`, `@Matches`, `@IsEmail`, …).
3. Si algo falla responde **400** con `{ "message": "Datos inválidos", "errors": { "campo": "mensaje" } }`.
4. Las reglas que consultan la base de datos (SKU único, correo repetido, categoría activa, stock suficiente) están en los
   servicios y usan el mismo formato (**409** / **400**).

Validadores propios (`@PasswordNoDebil`, `@Match`) en `src/common/validators.ts`.

## Fotos de productos: Multer + Cloudinary

`POST /productos/:id/imagen` (multipart/form-data, campo `imagen`):

1. **Multer** recibe el archivo (`src/productos/imagen.config.ts`): solo JPG, PNG o WEBP (por tipo y extensión), máximo
   **2 MB**. Lo deja en memoria (`memoryStorage`); no se escribe nada en el disco del servidor.
2. El servicio comprueba los **primeros bytes** del archivo (un `.txt` renombrado a `.png` se rechaza).
3. `ImagenesService` (`src/productos/imagenes.service.ts`) lo sube a **Cloudinary** reducido a un máximo de 1200 px.
4. En PostgreSQL se guardan la **URL** (`imagen`) y el identificador de Cloudinary (`imagenPublicId`).
5. Al reemplazar o quitar la foto, la anterior se borra de Cloudinary. Si falla el guardado en la base, la foto recién
   subida también se borra (no quedan fotos huérfanas).

Errores con el mismo formato de siempre: `{ errors: { imagen: "…" } }` (400 tipo/tamaño/archivo inválido,
502 si Cloudinary falla, 503 si Cloudinary no está configurado). El resto de la API funciona sin Cloudinary.

**Configurar Cloudinary:** crear una cuenta gratuita en cloudinary.com, abrir el panel (Dashboard), copiar la credencial de
API con formato `cloudinary://API_KEY:API_SECRET@CLOUD_NAME` y pegarla en `CLOUDINARY_URL` del `.env`.
Las fotos quedan en la carpeta `stockmoda/productos` de tu cuenta (se puede cambiar con `CLOUDINARY_FOLDER`).

## Base de datos (PostgreSQL)

TypeORM con el driver `pg`. Se configura con `DATABASE_URL` o con `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`,
`DB_NAME`; para bases en la nube agregar `DB_SSL=true`. `DB_SYNC` (por defecto activo) crea y actualiza las tablas solo;
en un sistema real se desactivaría y se usarían migraciones.

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| GET | /auth/captcha | CAPTCHA de texto (imagen SVG con letras deformadas, `svg-captcha`), de un solo uso, vence en 2 min |
| GET | /auth/captcha/:id/imagen | La imagen del CAPTCHA, para verla en el navegador (útil al probar con Swagger) |
| POST | /auth/password-strength | Nivel de la contraseña (débil / intermedia / fuerte) |
| POST | /auth/register | Registro con correo (rechaza contraseñas débiles; hash bcrypt) |
| POST | /auth/login | CAPTCHA + JWT + bloqueo tras 3 intentos; registra el ingreso |
| POST | /auth/logout | Registra la salida |
| POST | /auth/forgot-password | Envía un enlace temporal (15 min) al correo |
| POST | /auth/reset-password | Nueva contraseña con el token del enlace (un solo uso) |
| GET/POST/PATCH/DELETE | /categorias, /productos | CRUD; DELETE = **eliminación lógica** |
| PATCH | /…/:id/reactivar | Reactivar un registro dado de baja |
| POST / DELETE | /productos/:id/imagen | Subir / quitar foto (Multer + Cloudinary) |
| GET/POST | /ventas | Registra la venta y descuenta stock (transacción) |
| GET | /ventas/estadisticas | Total vendido por mes (gráfico) |
| GET | /reportes/stock, /reportes/ventas?desde=&hasta= | Reportes **PDF** (pdfkit) |
| GET | /accesos | Log de accesos (solo admin) |
| GET, PATCH | /usuarios, /usuarios/:id/estado | Solo admin |

## Recuperación de contraseña

1. El usuario ingresa su correo → se genera un token aleatorio; solo se guarda su **hash SHA-256** y vence en 15 minutos.
2. Con SMTP configurado (`SMTP_*` en `.env`) se envía el enlace por correo. Sin SMTP el enlace se escribe en la consola del
   servidor, y con `RESET_LINK_IN_RESPONSE=true` (solo desarrollo) también se devuelve en la respuesta para la demo.
3. La respuesta es la misma exista o no el correo (no revela qué cuentas existen).

## Log de accesos

Cada login y logout guarda usuario, IP, evento (`ingreso` / `salida`), navegador y fecha/hora. Detrás de un proxy
(Docker/Kubernetes) definir `TRUST_PROXY=true` para registrar la IP real.

## Variables de entorno

Ver `.env.example`.

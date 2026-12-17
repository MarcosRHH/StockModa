# DESARROLLO WEB BACKEND
# StockModa — Sistema de control de inventarios para venta de ropa

Proyecto final: **React** (frontend) + **NestJS** (backend).

```
stockmoda/
├── backend/            API NestJS (PostgreSQL + TypeORM, Multer + Cloudinary, pdfkit, Swagger)
├── frontend/           React + Vite
├── docker-compose.yml  Todo con un comando
└── k8s/                Manifiestos de Kubernetes
```

## Ejecutar en local

**Antes:** crear una cuenta gratuita en Cloudinary y copiar su credencial `cloudinary://API_KEY:API_SECRET@CLOUD_NAME`
(ver `backend/README.md`). Sin ella todo funciona menos subir fotos.

Terminal 1 — base de datos (PostgreSQL en Docker):
```bash
docker compose up -d db
```
Terminal 2 — backend:
```bash
cd backend && cp .env.example .env     # pegar CLOUDINARY_URL en .env
npm install && npm run start:dev
```
Terminal 3 — frontend:
```bash
cd frontend && npm install && npm run dev
```
Abrir http://localhost:5173 · Swagger: http://localhost:3000/docs

Usuarios: `admin / Admin#2026` (administrador) y `vendedor / Vende#2026`.

## Con Docker

```bash
cp .env.example .env        # completar CLOUDINARY_URL
docker compose up --build
```
Frontend http://localhost:8080 · API http://localhost:3000. Levanta PostgreSQL, el backend y el frontend; la base se
guarda en el volumen `pgdata` y las fotos en Cloudinary.

## Para acceder a la base de datos en docker desktop
docker exec -it stockmoda-db-1 psql -U postgres -d stockmoda

## Eliminar base de datos de docker para crearla nuevamente
docker compose down -v
docker compose up -d db 

## Con Kubernetes

Ver `k8s/README.md`.

## Cumplimiento de los requisitos

| # | Requisito | Estado |
|---|---|---|
| 1 | Objetivo definido | Control de inventarios para venta de ropa |
| 2 | Menú | Barra de navegación superior (responsive) |
| 3 | CRUD con eliminación lógica | Productos y categorías (`activo = false`, se pueden reactivar) |
| 4 | Frontend React | `frontend/` |
| 5 | Backend NestJS | `backend/` |
| 6 | Validaciones | Todas en el backend con DTO (y Multer para fotos) |
| 7 | Reporte PDF | Stock y ventas, generados en el servidor (pdfkit) |
| 8 | Gráfico estadístico | Stock por categoría y ventas por mes (Recharts) |
| 9 | Contraseña débil / intermedia / fuerte, cifrada | Validada en el backend; guardada con bcrypt |
| 10 | Login, permisos y CAPTCHA | JWT, roles admin/vendedor, CAPTCHA validado en el servidor |
| 11 | Bloqueo tras 3 intentos | Bloqueo temporal (30 s, configurable) |
| 12 | Olvidé mi contraseña | Enlace temporal por correo con token de un solo uso |
| 13 | Log de accesos | Usuario, IP, evento, navegador, fecha y hora (pantalla "Accesos", solo admin) |
| 14 | Funciona en móvil | Diseño responsive |
| 15 | Documentación de la API | Swagger en `/docs` |
| 16 | GitHub + aviso a Telegram | **Pendiente (lo haces tú)**: subir el repositorio y enviar el enlace |
| 17 | Sitio gratuito | **Pendiente**: ver "Despliegue" |
| 18 | Docker | `docker-compose.yml` y Dockerfiles |
| 19 | Kubernetes | `k8s/` |
| 20 | Agente inteligente (opcional) | No incluido |

## Despliegue gratuito (punto 17)

Como la base está en PostgreSQL y las fotos en Cloudinary, el backend **no guarda nada en su disco** y se puede
desplegar en hostings gratuitos que reinician sus servidores sin perder datos.

- **Base de datos:** Neon o Supabase (PostgreSQL gratuito). Copiar su cadena de conexión a `DATABASE_URL` (con `DB_SSL=true`).
- **Backend:** Render o Railway usando el `Dockerfile` de `backend/`. Variables: `DATABASE_URL`, `DB_SSL=true`,
  `CLOUDINARY_URL`, `JWT_SECRET`, `FRONTEND_URL`, `CORS_ORIGIN`, `RESET_LINK_IN_RESPONSE=false` (con SMTP real).
- **Frontend:** Vercel o Netlify (build `npm run build`, carpeta `dist`, variable `VITE_API_URL` con la URL del backend).
- Las credenciales se cargan como variables de entorno del hosting; **nunca** se suben a GitHub.

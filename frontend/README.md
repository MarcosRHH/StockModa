# StockModa — Frontend (React + Vite)

Frontend del sistema de control de inventarios para venta de ropa.
**No contiene validaciones propias:** envía los datos al backend (NestJS) y muestra los errores que devuelven los DTO y Multer.

## Ejecutar

1. Levantar el backend (carpeta `../backend`) en http://localhost:3000
2. Luego:

```bash
npm install
npm run dev
```

Abrir http://localhost:5173. Si el backend está en otra URL, cambiar `VITE_API_URL` en `.env`.

## Usuarios de prueba

| Usuario  | Contraseña  | Rol      |
|----------|-------------|----------|
| admin    | Admin#2026  | admin    |
| vendedor | Vende#2026  | vendedor |

## Pantallas

Login (CAPTCHA, bloqueo 3 intentos) · Registro (con correo y medidor de contraseña) · Recuperar / restablecer contraseña ·
Productos (tabla y catálogo con fotos) · Categorías · Ventas · Reportes y estadísticas (gráficos + PDF) ·
Usuarios y Accesos (solo admin) · Dashboard en `/dashboard`.

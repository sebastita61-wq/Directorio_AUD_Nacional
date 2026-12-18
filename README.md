# Auden

Directorio web de auditores conectado a PostgreSQL local. La aplicación accede a la base desde el servidor Next.js; las credenciales de PostgreSQL nunca se exponen al navegador.

## Requisitos

- Node.js compatible con Next.js 16.
- PostgreSQL local instalado y en ejecución.
- Una base de datos y un usuario PostgreSQL con permiso para crear tablas.

## Puesta en marcha

1. Crea una base `auden` y un usuario PostgreSQL, y configura `DATABASE_URL` en `.env.local` (plantilla en `.env.example`).
2. Ejecuta `npm run db:init` para crear las tablas e importar las empresas y auditores de ejemplo.
3. Define temporalmente `AUDEN_JULIO_PASSWORD`, `AUDEN_JORGE_PASSWORD` y `AUDEN_JOSE_PASSWORD` en el entorno de la terminal con las contraseñas que se asignarán a las tres cuentas indicadas.
4. Ejecuta `npm run users:provision`. Las contraseñas se guardan únicamente como hashes bcrypt.
5. Ejecuta `npm run dev` y abre la URL local de Next.js.

Las cuentas creadas son Julio Salinas y Jorge Moreno (`super_admin`) y José Pantoja (`company_director`), asignado a la empresa con acrónimo SSN. `npm run users:provision` se puede repetir para cambiar sus contraseñas.

## Roles

- `super_admin`: acceso a todas las empresas y datos salariales.
- `company_director`: acceso a la empresa asignada, incluidos datos salariales; puede registrar novedades.
- `viewer`: acceso de consulta a la empresa asignada.

Las sesiones se guardan en PostgreSQL, con token aleatorio almacenado como hash y cookie `HttpOnly`. La inactividad cierra la sesión después de 15 minutos. La recuperación por correo no está conectada a un servicio de correo; el administrador puede restablecer una clave con `npm run users:provision`.

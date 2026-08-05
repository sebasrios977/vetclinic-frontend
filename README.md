# vetclinic-app

Frontend en React + Vite que consume la API REST [`vetclinic-api`](../backend) para la gestión de historias clínicas veterinarias, con 4 roles: **admin**, **veterinario**, **recepcionista** y **dueño**.

## Stack técnico

- **React 19 + Vite** — SPA, sin SSR.
- **React Router 7** — rutas, `ProtectedRoute` (requiere sesión) y `RoleRoute` (requiere rol).
- **Zustand + `persist`** — estado global. Solo `useAuthStore` persiste en `localStorage` (`token` + `user`, nunca contraseñas ni nada que el backend no devuelva ya). `useUIStore` (toasts, modal de confirmación, loading global) no persiste — es efímero.
- **Tailwind CSS v4** (`@tailwindcss/vite`, sin `tailwind.config.js` — el theme vive en `src/index.css` vía `@theme`).
- **Axios**, con una única instancia (`services/apiClient.js`) que adjunta el JWT y redirige a `/login` en cualquier `401`.
- **react-hook-form + zod** — todos los formularios.
- **@tanstack/react-query** — fetching/cache/loading/error de datos del servidor. Ver justificación abajo.
- **date-fns** — formateo de fechas en español.
- **Recharts** — los dos gráficos del dashboard de admin (mascotas por especie, citas por estado).
- **@heroicons/react** — set de íconos consistente para sidebar, botones y estados.

### Por qué React Query en vez de un `useApiQuery` casero

El prompt original dejaba la puerta abierta a cualquiera de las dos opciones. Se eligió React Query porque varias vistas comparten los mismos datos con distintos filtros (mascotas, citas, historiales) y necesitan invalidarse entre sí después de un `create`/`update`/`delete` (ej. crear una mascota debe refrescar la lista de mascotas sin recargar la página) — eso es exactamente lo que resuelve React Query out-of-the-box (`invalidateQueries`), y reimplementarlo a mano en un hook propio habría significado reconstruir cache, deduplicación de requests y reintentos con más código y más bugs potenciales que solo instalar la librería.

## Instalación

```bash
npm install
cp .env.example .env   # ajusta VITE_API_URL si hace falta
npm run dev
```

Corre en `http://localhost:5173` por defecto (puerto de Vite).

## Variables de entorno

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base de `vetclinic-api`, **incluye** `/api`. En desarrollo local: `http://localhost:5001/api` (el backend corre en el puerto 5001, no 5000, porque ese puerto choca con AirPlay Receiver en macOS — ver el README del backend). |

## Cómo correr junto al backend

1. Sigue el README de `../backend` para levantar MongoDB (Docker), correr `npm run seed` y arrancar `vetclinic-api` (`npm run dev`, puerto 5001).
2. En el backend, confirma que `CORS_ORIGIN` en su `.env` incluya `http://localhost:5173` (el puerto de este proyecto) — si no, el navegador bloqueará las peticiones por CORS.
3. Corre este proyecto con `npm run dev`.
4. Usa las credenciales del seed del backend para entrar (ver su README): `admin@vetclinic.com` / `Admin123!`, `veterinario@vetclinic.com` / `Vet123!`, etc.

Para producción, `VITE_API_URL` debe apuntar a la URL de Render donde esté desplegado `vetclinic-api`, y ese backend debe tener el dominio de este frontend (ej. tu URL de Vercel/Netlify) en su `CORS_ORIGIN`.

## Capturas por rol

| Admin (dashboard + gráficos) | Veterinario (ficha de mascota) |
|---|---|
| ![Admin](docs/screenshots/admin-dashboard.png) | ![Veterinario](docs/screenshots/veterinario-pet-detail.png) |

| Recepcionista (mascotas) | Dueño (ficha solo lectura) |
|---|---|
| ![Recepcionista](docs/screenshots/recepcionista-pets.png) | ![Dueño](docs/screenshots/dueno-pet-readonly.png) |

## Arquitectura

```
routes (páginas) → components (por dominio) → services (axios) → API
                         ↓
                  store (Zustand) + hooks
```

### Por qué la capa de `services/`

Igual que en el backend, **ningún componente llama a axios directamente** — todos pasan por `services/*.js`. Esto centraliza en un solo lugar: la forma exacta de cada endpoint (`/api/pets`, `/api/pets/breeds`, etc.), cómo se desenvuelve la respuesta (`{ success, data: {...} }`), y facilita cambiar la API sin tocar 15 componentes. `apiClient.js` es la única pieza que conoce axios; el resto de `services/` solo lo usa.

### Cómo funciona `RoleRoute`

`ProtectedRoute` (requiere sesión) envuelve todo el árbol autenticado; dentro de él, `RoleRoute` se usa como *layout route* de React Router:

```jsx
<Route element={<RoleRoute allowed={['admin']} />}>
  <Route path="users" element={<UsersPage />} />
</Route>
```

Lee `hasRole(...allowed)` desde `useAuthStore` (vía el hook `useAuth`) y, si no coincide, redirige a `/unauthorized` en vez de renderizar `<Outlet/>`. El mismo `hasRole` se reutiliza dentro de los componentes (no solo en rutas) para decidir qué botones mostrar — por ejemplo, `PetProfile.jsx` solo muestra "Editar" si `hasRole('admin', 'recepcionista')`, sin repetir la lista de roles en cada lugar donde se necesita (la lista de qué rutas ve cada rol vive en un solo array declarativo: `components/layout/navConfig.js`).

Importante: `RoleRoute` es una capa de **UX**, no de seguridad — la autorización real ocurre en el backend (middlewares `authorize`/`ownership`). Si al backend le pegas sin pasar por el frontend, sigue rechazando con 403 igual. El frontend solo evita mostrarte botones/rutas que de todas formas te rebotarían.

### Estructura de carpetas

- `services/` — toda llamada HTTP.
- `store/` — `useAuthStore` (sesión) y `useUIStore` (toasts, confirm dialog, loading global).
- `hooks/useAuth.js` — capa fina sobre `useAuthStore` que además orquesta login/register llamando a `authService`.
- `components/ui/` — genéricos, sin conocimiento del dominio ni del store (con dos excepciones documentadas en el propio código: `Toast` y `ConfirmDialog`, que por naturaleza son estado global).
- `components/<dominio>/` — un folder por entidad (`pets`, `appointments`, `medical-records`, `users`), con sus forms/listas/detalle.
- `pages/` — una página por ruta; orquestan las queries de React Query y componen los componentes de dominio.
- `router/` — `AppRouter.jsx` (árbol de rutas) y `HomeRedirect.jsx` (la ruta `/` no es la misma vista para todos los roles).

## Ajustes hechos sobre el prompt original (para que calzara con el backend real)

Este frontend se construyó sobre una API ya existente, no al revés, así que hubo un par de adaptaciones deliberadas:

- **Raza de mascota** es un `<select>` alimentado por `GET /api/pets/breeds` (catálogo por especie), no texto libre — el backend valida contra ese catálogo para que los reportes futuros por raza no se fragmenten por texto inconsistente.
- **`GET /api/users` es admin-only** en el backend; para que recepcionista pudiera elegir un dueño al registrar una mascota (y cualquier staff eligiera un veterinario al agendar una cita), se agregaron dos endpoints acotados de solo lectura (`/users/owners`, `/users/veterinarians`) — ver el README del backend.
- **"Registrar dueño nuevo"** desde el formulario de mascota usa `authService.register()` directo (no el hook `useAuth().register()`), a propósito: así no se reemplaza la sesión de la recepcionista logueada por la del dueño recién creado.
- El toggle de **activar/desactivar staff** y el **dashboard de métricas** del admin no existían en la API original — se agregaron al backend (`active` en `User`, `GET /api/dashboard/stats`) antes de construir estas vistas.

## Calidad

- **Estados de carga/error/vacío**: toda vista que consume datos usa `Skeleton` (loading), `ErrorState` con botón de reintentar, o `EmptyState` — nunca una pantalla en blanco silenciosa.
- **Errores del backend**: `apiClient.js` expone `getErrorMessage()` (mensaje legible, prioriza el que manda el backend) y `getFieldErrors()` (errores por campo de `express-validator`). Todos los formularios usan `utils/applyServerErrors.js` para mapear esos errores de campo directamente a `react-hook-form`, y solo caen a un toast genérico si el error no es de un campo específico.
- **Accesibilidad**: labels asociados a inputs (`useId`), `aria-invalid`/`aria-describedby` en errores, `role="dialog"` + `aria-modal` + cierre con Escape en modales, focus visible en toda la app (`:focus-visible` global en `index.css`).
- **Responsive mobile-first**: sidebar fija en desktop (`md:flex`, oculta en móvil), menú inferior fijo en móvil (`md:hidden`), probado en viewport de 375px.

## Cómo se probó

Se corrió un flujo completo con Playwright (headless) contra el backend real (no mocks): login como **veterinario** → dashboard con sus citas del día → ver mascotas → abrir una ficha → crear un registro médico nuevo (verificado que aparece en el historial); logout → login como **dueño** → confirmar que "Mis Mascotas" solo lista las propias, que la ficha es 100% de solo lectura (sin botones de editar), y que intentar entrar a `/pets` o `/users` redirige a `/unauthorized`. También se verificó el flujo de **recepcionista** creando una mascota con el catálogo de razas y un dueño nuevo, el **dashboard de admin** con sus gráficos, y el layout responsive en 375px. Cero errores de consola en todos los flujos. `npm run build` pasa sin errores.

### Nota sobre `npm audit`

`react-router-dom` reporta una vulnerabilidad alta (RSC Mode CSRF Bypass) sin fix disponible en la rama 7.x actual. No aplica a este proyecto: es un SPA 100% cliente, nunca se corre en modo RSC/SSR. Se dejó la última versión en vez de forzar un downgrade de 7 releases por una vulnerabilidad que no puede activarse aquí.

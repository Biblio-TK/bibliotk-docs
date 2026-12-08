# 03 — Implementación Frontend, Backend, Integración y Base de Datos

Resumen técnico de lo construido en los tres repositorios de código (rama `develop`, 8 de diciembre de 2026).

```mermaid
flowchart LR
  subgraph Cliente
    UI["Angular 21 PWA<br/>Service Worker + IndexedDB"]
  end
  subgraph VPS["VPS (Docker Compose)"]
    NGX["Nginx<br/>TLS 1.2/1.3, CSP, rate limit"]
    API["NestJS 11<br/>74 endpoints REST"]
    DB[("PostgreSQL 16<br/>Flyway V1–V9")]
    S3[("MinIO S3<br/>portadas y fotos")]
  end
  EXT["Google Books / OpenLibrary / Crossref<br/>reCAPTCHA / SMTP"]
  UI -->|"HTTPS + Bearer JWT (+ X-MFA-Proof)"| NGX
  NGX -->|"/api/*"| API
  NGX -->|"/uploads/*"| S3
  API --> DB
  API --> S3
  API --> EXT
```

---

## 1. Frontend (`bibliotk-frontend`)

| Aspecto | Implementación |
| :--- | :--- |
| Framework | Angular `^21.2`, *standalone components*, `ChangeDetectionStrategy.OnPush`, *signals* (`signal`, `computed`, `effect`) y *control flow* (`@if`, `@for`) |
| UI | PrimeNG `^21`, Tailwind CSS `^4`, modo claro / oscuro (`core/theme/theme.service.ts`) |
| Organización | `core/` (autenticación, servicios transversales, cliente API), `features/` (12 módulos funcionales con *lazy loading*), `shared/` (componentes, directivas y validadores reutilizables) |
| Módulos funcionales | `admin`, `auth`, `autoprestamo`, `bibliotecario`, `catalogacion`, `catalogo`, `circulacion`, `dashboard`, `landing`, `lector`, `multas`, `usuarios` |
| Routing | `app.routes.ts` con `loadComponent` por ruta; rutas privadas con `authGuard` + `roleGuard(...)` |
| Estado | Servicios con *signals* por dominio; sesión en `AuthService` (token, usuario, vigencia del JWT) |
| PWA / offline | `ngsw-config.json`, cola en `IndexedDB` (`offline-queue-db.service.ts`), `offline-sync.service.ts`, `connectivity-observer.service.ts` |
| Escaneo | `@zxing/browser` para QR e ISBN con cámara (`barcode-scanner-modal`) |
| Calidad | ESLint + Prettier + Husky + lint-staged + Commitlint; **70 archivos de prueba** con Vitest (657 pruebas) |

**Componentes reutilizables destacados (`shared/`):** `book-card`, `availability-badge`, `site-navbar`, `captura-foto`, `connectivity-banner`, `requisitos-contrasena`, `recaptcha`, `aviso-legal`, `theme-toggle`; directivas `book-cover-fallback` y `bloquear-cierre-dialogo`; pipes, utilidades y validadores de usuario.

## 2. Backend (`bibliotk-backend`)

| Aspecto | Implementación |
| :--- | :--- |
| Framework | NestJS `^11`, TypeScript estricto (cero `any`) |
| Módulos | `auth` (+ `mfa`), `usuarios`, `books`, `catalogo`, `prestamos`, `autoprestamo`, `circulacion`, `multas`, `auditoria`, `sync-offline`, `storage`, `mail` |
| API | **74 endpoints** en 14 controladores, documentados con Swagger (`/docs` solo fuera de producción) y exportados a `openapi.json` |
| Validación | DTOs con `class-validator`; `ValidationPipe` global con `whitelist`, `forbidNonWhitelisted` y `transform` |
| Autenticación | JWT (`JWT_EXPIRES_IN=8h`), MFA TOTP (`otplib`) con *step-up* `X-MFA-Proof`, recuperación de contraseña por SMTP (`nodemailer`) |
| Autorización | `JwtAuthGuard` y `RolesGuard` globales (`APP_GUARD`); `@Public()` solo en 17 endpoints; `@RequireMfa()` en 14 |
| Errores | Excepciones HTTP tipadas de Nest con mensajes en español y códigos de negocio (`MFA_REQUIRED`, `MFA_NOT_CONFIGURED`, etc.); filtro global que registra los `5xx` con stack y `requestId` y responde sin detalles internos (`backend#87`) |
| Integraciones | MinIO (`@aws-sdk/client-s3`), Google Books / OpenLibrary / Crossref, Google reCAPTCHA, SMTP |
| Observabilidad | Una línea JSON por petición (`HttpLoggingMiddleware`), `X-Request-Id` y `GET /health/metrics` solo `ADMIN` (`backend#87`) |
| Calidad | **52 suites unitarias** (Jest, 430 pruebas) y **7 suites E2E** contra PostgreSQL real (85 pruebas, incluidas `seguridad` y `sesiones`) |

## 3. Integración Frontend ↔ Backend

- **Contrato único:** el backend genera `openapi.json` (`npm run openapi:generate`, `backend#61`) y el frontend genera su cliente tipado con `ng-openapi-gen` (`npm run generate:api`) en `src/app/core/api` (73 funciones). Ningún componente arma URLs a mano.
- **Interceptores HTTP del frontend:**
  - `auth.interceptor.ts`: agrega `Authorization: Bearer`, y ante un `401` cierra la sesión una sola vez y redirige a `/login?sesion=expirada` (`frontend#128`).
  - `mfa-step-up.interceptor.ts`: ante `403 MFA_REQUIRED` abre el diálogo MFA, obtiene la prueba y reintenta la petición (`frontend#75`, `frontend#104`).
- **Manejo de respuestas:** `api-error.util.ts` traduce errores HTTP a mensajes para el usuario; los estados de carga, vacío y error se modelan con *signals*.
- **Revalidación de sesión:** al iniciar la app se consulta `GET /auth/me` para tomar el rol real del servidor (`frontend#128`).
- **Archivos:** portadas y fotos se suben a `storage` y se sirven por Nginx en `/uploads/*` desde MinIO (`backend#43`, `backend#82`).
- **Offline:** operaciones del mostrador sin red se encolan en `IndexedDB` y se envían por lote a `POST /sync/batch`, idempotente por `idTransaccionLocal` (`backend#39`, `frontend#127`).

## 4. Base de datos (`bibliotk-infra/database/migrations`)

PostgreSQL 16, versionado con **Flyway** (migraciones inmutables `V1`–`V9`) y mapeado en el backend con **Drizzle ORM** (`src/database/schema/*.schema.ts`).

| Migración | Contenido |
| :--- | :--- |
| `V1__initial_schema.sql` | 12 tablas base: `usuarios`, `credenciales_qr`, `categorias`, `autores`, `libros`, `libros_autores`, `ejemplares`, `prestamos`, `multas`, `cola_sincronizacion_offline`, `logs_sistema`, `configuracion_sistema` |
| `V2__optimize_catalog_indexes.sql` | Índices `pg_trgm` para búsqueda (ISBN, subtítulo, editorial, categoría) e índices de disponibilidad y ubicación |
| `V3__add_usuarios_consentimiento_datos.sql` | Consentimiento legal de datos en `usuarios` |
| `V4__offline_sync_indexes.sql` | Índices de la cola de sincronización |
| `V5__add_mfa.sql` | `mfa_credenciales`, `mfa_codigos_respaldo`, `mfa_pruebas_consumidas` |
| `V6__libros_costo_estimado.sql` | Costo estimado por libro e índice de ubicación completa |
| `V7__solicitudes_autoprestamo.sql` | `solicitudes_autoprestamo` y su tabla de ejemplares |
| `V8__update_max_renovaciones_default.sql` | Máximo de renovaciones por defecto = 1 |
| `V9__password_reset.sql` | `tokens_recuperacion_password` y `password_actualizado_en` |

**Integridad:** llaves foráneas en todas las relaciones, `CHECK` y *enums* (`tipo_adquisicion`, estados de préstamo y de usuario), transacciones ACID en operaciones compuestas (préstamo + ejemplar + bitácora). **Consultas optimizadas:** índices trigram para búsqueda difusa, índices parciales para ejemplares disponibles y paginación en todos los listados. **Validación en CI:** cada PR de `bibliotk-infra` ejecuta `flyway migrate` contra PostgreSQL 16 limpio.

Detalle completo de columnas: [Diccionario de Datos](../diccionarioDatos.md).

---

Documento anterior: [02 — UI/UX vs prototipo](./02-ui-ux-vs-prototipo.md) · Siguiente: [04 — Patrones de diseño](./04-patrones-diseno.md)

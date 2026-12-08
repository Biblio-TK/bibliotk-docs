# 06 — Rutas Seguras en el Backend y Principios de Seguridad (OWASP)

Cubre los rubros *Manejo de Rutas Seguras en el Backend* y *Principios de Seguridad y Buenas Prácticas*. Las pruebas de estos controles se documentan en [Unidad 4 — Pruebas de Seguridad](../Unidad4/05-pruebas-seguridad.md).

---

## 1. Rutas seguras: política *secure-by-default*

En `src/app.module.ts` se registran tres guards **globales** (`APP_GUARD`), así que **todo endpoint queda protegido salvo que se marque explícitamente como público**:

| Orden | Guard | Qué hace |
| :-: | :--- | :--- |
| 1 | `ThrottlerGuard` | Límite global de 100 peticiones/min por IP; límites más estrictos con `@Throttle` en login (5/min) y recuperación (3 cada 15 min) |
| 2 | `JwtAuthGuard` | Exige `Authorization: Bearer <jwt>` válido, salvo en endpoints con `@Public()` |
| 3 | `RolesGuard` | Compara el rol del token con `@Roles(...)` del endpoint; responde `403` si no coincide |
| + | `MfaGuard` + `@RequireMfa()` | En acciones sensibles exige además una prueba MFA `X-MFA-Proof` de un solo uso |

`JwtStrategy` valida en cada petición que el usuario siga existiendo y esté `ACTIVO` (si no, `403`), que el token sea de `scope: 'access'` y que no se haya emitido antes del último cambio de contraseña.

### 1.1 Mapa de rutas por nivel de acceso

| Nivel | Cantidad | Ejemplos |
| :--- | :---: | :--- |
| Público (`@Public()`) | 17 | `POST /auth/login`, `POST /auth/password/*`, `POST /usuarios/solicitud`, `GET /catalogo/*`, `GET /health` |
| Autenticado, cualquier rol | — | `GET /auth/me`, `GET /prestamos/mis-prestamos`, `GET /usuarios/mi-credencial` |
| Personal (`ADMIN`, `BIBLIOTECARIO`) | mayoría | Préstamos, devoluciones, inventario, dictamen de usuarios, multas, sincronización offline |
| Solo `ADMIN` | — | Gestión de personal (`/usuarios/personal`), bitácora (`/auditoria`), reinicio de MFA, métricas (`/health/metrics`) |
| Sensibles con MFA *step-up* | 14 | Condonar / cobrar multas, cambiar tarifas, baja de libros y usuarios, dictaminar, regenerar QR, gestionar personal, reiniciar MFA |

### 1.2 Aislamiento por propietario (BOLA / IDOR)

`assertPropietarioORPersonal()` (`src/auth/utils/assert-propietario.util.ts`) garantiza que un `LECTOR` solo lea o modifique **sus propios** recursos (préstamos, multas, credencial, solicitudes de autopréstamo), mientras el personal puede consultarlos todos. El operador de una acción se toma siempre del token, nunca del cuerpo de la petición (corrección de *spoofing* en `backend#33`). La revisión completa de autorización por rol y por usuario en todos los endpoints se hizo en `backend#84`.

### 1.3 Rutas del frontend

Todas las rutas privadas declaran `authGuard` + `roleGuard(...)` en `app.routes.ts`, incluida `/dashboard` (prueba automática en `app.routes.spec.ts`). El guard toma el rol del JWT vigente; la seguridad real sigue estando en el backend.

---

## 2. Principios de seguridad aplicados (OWASP Top 10)

| Riesgo OWASP | Control en Biblio-TK | Dónde |
| :--- | :--- | :--- |
| **A01 Broken Access Control** | Guards globales, `@Roles`, `assertPropietarioORPersonal`, *step-up* MFA | `app.module.ts`, `src/auth/**` |
| **A02 Cryptographic Failures** | `bcrypt` (10 rondas) para contraseñas; SHA-256 para tokens de recuperación; AES-256-GCM para secretos TOTP; TLS 1.2/1.3 con HSTS | `auth.service.ts`, `mfa-crypto.util.ts`, `nginx/prod.conf` |
| **A03 Injection** | Consultas parametrizadas con Drizzle ORM; escape de comodines `LIKE`/`ILIKE` | `src/database/utils/sql-search.util.ts` |
| **A03 XSS** | Angular escapa la interpolación por defecto; CSP en Nginx; sin `bypassSecurityTrust` en el código | `nginx/snippets/security-headers.conf` |
| **A04 Insecure Design** | Respuesta neutra en recuperación (sin enumerar cuentas); autopréstamo con autorización humana | `auth.service.ts`, `backend#73` |
| **A05 Security Misconfiguration** | Helmet; CORS restringido a `CORS_ORIGIN`; Swagger `/docs` deshabilitado en producción; `server_tokens off` | `http-security.config.ts`, `nginx/prod.conf` |
| **A07 Identification & Auth Failures** | MFA TOTP para personal, bloqueo por intentos, *rate limit* en login, expiración de JWT y cierre de sesión al vencer | Ver [05](./05-autenticacion-sesiones-recuperacion.md) |
| **A08 Mass Assignment / Integridad** | `ValidationPipe` con `whitelist` y `forbidNonWhitelisted`; el rol nunca se acepta del cliente | `http-security.config.ts`, DTOs |
| **A09 Logging & Monitoring** | Bitácora forense `logs_sistema` de acciones críticas, intentos fallidos y eventos MFA; logs JSON por petición sin contraseñas ni JWT, `5xx` con `requestId` y `GET /health/metrics` (`backend#87`) | `AuditoriaService`, `src/common/observability/` |
| **A10 SSRF** | Las portadas externas solo se descargan desde una lista blanca de hosts (`ALLOWED_EXTERNAL_COVER_HOSTS`) | `storage/utils/external-image.util.ts` |

### 2.1 Validación y sanitización de entradas

- DTOs con `class-validator` en todos los endpoints; propiedades desconocidas → `400`.
- Política de contraseña robusta en backend y frontend (`usuario.validators.ts`, `requisitos-contrasena`).
- Topes de negocio validados en servidor: días de préstamo (máximo 31), multa diaria (máximo $100 MXN), costo estimado ($0–$50,000) (`backend#72`, `backend#80`).
- Archivos: lista blanca de MIME, verificación de *magic bytes* y límite de 5 MB (`file-validation.util.ts`, `backend#60`).
- reCAPTCHA en la solicitud pública de registro (`backend#50`).

### 2.2 Cabeceras HTTP en producción (`nginx/snippets/security-headers.conf`)

`Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy`, además de redirección 301 de HTTP a HTTPS y *rate limit* por zona (login 5 r/min, catálogo 10 r/s, registro 5 r/min).

### 2.3 Gestión de secretos

- Variables de entorno validadas al arrancar con Zod (`env.validation.ts`): la API no inicia si falta `DATABASE_URL` o si `JWT_SECRET` tiene menos de 16 caracteres.
- Solo se versionan plantillas (`.env.example`, `.env.prod.example`); los `.env` reales están en `.gitignore`.
- En CI/CD los secretos viven en *GitHub Secrets* y se inyectan en el VPS durante el despliegue.

---

Documento anterior: [05 — Autenticación](./05-autenticacion-sesiones-recuperacion.md) · Siguiente: [07 — Git y políticas de PR](./07-git-y-politicas-pr.md)

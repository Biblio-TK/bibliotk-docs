# Pruebas de Seguridad — Biblio-TK v1.0.0

Este documento consolida el **modelo de seguridad en capas**, los **controles implementados**, las **suites de verificación automatizadas** y la **evidencia técnica en producción** para **Biblio-TK**.

---

## 1. Arquitectura de Seguridad en Capas (Defense in Depth)

```mermaid
flowchart TB
  C["Cliente Web / PWA HTTPS"] --> N["Capa 1: Nginx Reverse Proxy (TLS 1.2/1.3, HSTS, CSP, Rate Limit, /docs 404, /uploads solo GET/HEAD)"]
  N --> A["Capa 2: Express + Helmet + CORS estricto + Trust Proxy + ValidationPipe (whitelist/forbidNonWhitelisted)"]
  A --> G["Capa 3: Guards Globales NestJS (ThrottlerGuard -> JwtAuthGuard -> RolesGuard -> MfaGuard)"]
  G --> D["Capa 4: Dominio y Datos (assertPropietario, bcrypt, AES-256-GCM TOTP, SHA-256 tokens, Drizzle parametrizado)"]
  D --> P["Capa 5: Infraestructura (Redes Docker internal-net aislada, usuario no-root, backups cifrados AES-256-CBC)"]
```

---

## 2. Matriz de Pruebas de Seguridad (OWASP Top 10 & Controles Específicos)

| ID | Vector / Riesgo | Control Implementado en Código e Infraestructura | Prueba Automatizada / Verificación | Resultado / Estado |
| :---: | :--- | :--- | :--- | :--- |
| **SEC-01** | **Autenticación y Manejo de Tokens JWT** | JWT firmado con `JWT_SECRET` ($\ge 16$ chars, recomendado $\ge 32$), expiración `8h`, validación de `password_actualizado_en` en `JwtStrategy`, separación estricta de *scopes* (`access`, `mfa_setup`, `mfa_login`). | `autorizacion.e2e-spec.ts` (sin token, JWT expirado `401`), `password-reset.e2e-spec.ts` (invalidación de JWT tras reset), `mfa.e2e-spec.ts` (token temporal MFA rechazado en API) + `seguridad.e2e-spec.ts` *(firma con otra clave, `alg: none` y rol cambiado de `LECTOR` a `ADMIN` → `401`)*. | **Ejecutada** ([backend-seguridad-e2e.txt](./evidencias/backend-seguridad-e2e.txt)) |
| **SEC-02** | **Autorización por Defecto y RBAC** | `JwtAuthGuard` y `RolesGuard` registrados como `APP_GUARD` globales en `AppModule`; solo rutas marcadas explícitamente con `@Public()` permiten acceso anónimo. | `autorizacion.e2e-spec.ts` (controlador sintético sin decoradores → `401`; matriz `403` entre `ADMIN`, `BIBLIOTECARIO` y `LECTOR`) + `seguridad.e2e-spec.ts` (`/health/metrics`: `401` anónimo, `403` `LECTOR`, `200` `ADMIN`). | Implementada (`autorizacion.e2e-spec.ts` + PR `backend#84`) |
| **SEC-03** | **IDOR / BOLA (Control de Propiedad Horizontal)** | Helper `assertPropietario` + validación de propietario en servicios de préstamos, multas, autopréstamo y credenciales: un `LECTOR` solo accede a sus propios recursos. | `autorizacion.e2e-spec.ts` (`LECTOR A` recibe `403` al consultar/modificar recursos de `LECTOR B`; `BIBLIOTECARIO`/`ADMIN` autorizados). | Implementada (`autorizacion.e2e-spec.ts`) |
| **SEC-04** | **Protección de Rutas (Frontend & Nginx)** | Frontend: `authGuard`, `roleGuard` y redirección en sesión expirada (`PR #128`). Nginx producción: bloqueo `404` de `/docs` (Scalar/OpenAPI) y restricción `limit_except GET HEAD { deny all; }` en `/uploads/`. | `app.routes.spec.ts`, `auth.interceptor.spec.ts` + `curl -sS https://biblio-tk.duckdns.org/docs` → **`404 Not Found`**. | **Verificado en Producción** ([produccion-https-check.txt](./evidencias/produccion-https-check.txt)) |
| **SEC-05** | **MFA / TOTP y Step-Up (`X-MFA-Proof`)** | Secretos TOTP cifrados con **AES-256-GCM** (`MFA_ENCRYPTION_KEY` de 32 bytes), 10 códigos de respaldo hasheados de un solo uso, bloqueo tras 5 intentos fallidos (`15 min`), prueba temporal `X-MFA-Proof` de **un solo uso** en acciones delicadas. | `mfa.e2e-spec.ts` (8 casos: enrolamiento, bloqueo `MFA_NOT_CONFIGURED`, no reutilización de `X-MFA-Proof`, prohibición de auto-reset, preservación tras reset de contraseña). | Implementada (`mfa.e2e-spec.ts` + `mfa-crypto.util.spec.ts`) |
| **SEC-06** | **Inyección SQL (SQLi)** | Consultas parametrizadas mediante **Drizzle ORM** y utilitario `sql-search.util.ts` que escapa comodines `LIKE`/`ILIKE`; sin concatenación de SQL dinámico. | `sql-search.util.spec.ts` + `seguridad.e2e-spec.ts` *(`' OR 1=1 --`, `' OR '1'='1`, `'; DROP TABLE libros; --` y `UNION SELECT password_hash` en `GET /catalogo/libros?busqueda=` → `200` sin resultados ni fuga; `categoriaId=1 OR 1=1` → `400`)*. | **Ejecutada** ([backend-seguridad-e2e.txt](./evidencias/backend-seguridad-e2e.txt)) |
| **SEC-07** | **XSS y Cabeceras de Seguridad HTTP** | **Helmet** en NestJS (`crossOriginResourcePolicy`, `X-Powered-By` eliminado) + **Nginx** `security-headers.conf`: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy` (`object-src 'none'`, `frame-ancestors 'self'`, `base-uri 'self'`, `form-action 'self'`, orígenes reCAPTCHA permitidos). Angular sanitiza plantillas por defecto. | `http-security.config.spec.ts` + `curl -sI https://biblio-tk.duckdns.org` + `seguridad.e2e-spec.ts` *(`<script>` e `<img onerror>` en `POST /usuarios/solicitud` se guardan como texto y vuelven como `application/json` con `nosniff`, nunca como HTML)*. | **Headers Verificados en Producción** ([produccion-https-check.txt](./evidencias/produccion-https-check.txt)) + **E2E ejecutada** ([backend-seguridad-e2e.txt](./evidencias/backend-seguridad-e2e.txt)) |
| **SEC-08** | **CSRF y CORS Estricto** | Autenticación *stateless* por cabecera `Authorization: Bearer <jwt>` (sin cookies de sesión susceptibles a CSRF). `app.enableCors` restringido a lista explícita `CORS_ORIGIN`. | `http-security.config.spec.ts` + `seguridad.e2e-spec.ts` *(preflight y `GET` desde un `Origin` no permitido sin `Access-Control-Allow-Origin`; el origen de `CORS_ORIGIN` sí lo recibe)*. | **Ejecutada** ([backend-seguridad-e2e.txt](./evidencias/backend-seguridad-e2e.txt)) |
| **SEC-09** | **Mass Assignment / Validación de Entrada** | `ValidationPipe` global con `whitelist: true`, `forbidNonWhitelisted: true` y `transform: true`; política de contraseña robusta obligatoria y validación de MIME/magic bytes en cargas a MinIO (`file-validation.util.ts`). | `usuario-validators.decorator.spec.ts`, `file-validation.util.spec.ts`, `seguridad.e2e-spec.ts` *(`rol: 'ADMIN'` o `estado: 'ACTIVO'` en `POST /usuarios/solicitud` → `400` y la cuenta no se crea)*. | **Ejecutada** ([backend-seguridad-e2e.txt](./evidencias/backend-seguridad-e2e.txt)) |
| **SEC-10** | **Fuerza Bruta, Enumeración y Anti-Bot** | Doble capa de *rate limiting*: Nginx (`auth_login_limit` `5r/m`, `auth_limit` `20r/m`, `register_limit` `5r/m`, `catalog_public_limit` `10r/s`) + NestJS `ThrottlerGuard` (`100 req/min` global, `5/min` en login, `3/15min` en `password/solicitar`). Respuesta genérica anti-enumeración en recuperación de contraseña y **Google reCAPTCHA** en registro público. | `password-reset.e2e-spec.ts` (verifica `200` idéntico anti-enumeración y `429` en la 4ª solicitud), `recaptcha.service.spec.ts`, `flujos-criticos.e2e-spec.ts` (rechaza solicitud sin `recaptchaToken`), `seguridad.e2e-spec.ts` (6º login en un minuto desde la misma IP → `429`). | Implementada en E2E y Nginx producción |
| **SEC-11** | **Sesiones Revocables y Recuperación por Pregunta Secreta** | Cada access token lleva un `jti` registrado en `sesiones_usuario` (`V10`): el usuario lista y cierra sesiones, `POST /auth/logout` invalida el token y suspender la cuenta o restablecer la contraseña revoca todas (`backend#85`). La pregunta secreta (`V11`) guarda solo el hash bcrypt de la respuesta normalizada, devuelve una pregunta señuelo estable para cuentas inexistentes, un único mensaje de error con tiempos igualados, bloqueo de 30 min tras 5 fallos y exige MFA al personal (`backend#86`). | `sesiones.e2e-spec.ts` (9 pruebas: `401` tras cierre remoto, `404` al cerrar sesiones ajenas, revocación por suspensión y por reset) + `password-reset.e2e-spec.ts` (anti-enumeración, bloqueo tras 5 fallos, MFA del personal con códigos de respaldo) + `pregunta-seguridad.service.spec.ts` (21 pruebas). | **Ejecutada** ([backend-e2e-integracion.txt](./evidencias/backend-e2e-integracion.txt)) |

---

## 3. Verificación Real de Seguridad en Producción (`https://biblio-tk.duckdns.org`)

Resultados extraídos directamente el **8 de diciembre de 2026** desde [`evidencias/produccion-https-check.txt`](./evidencias/produccion-https-check.txt):

1. **Redirección forzada HTTPS:** `http://biblio-tk.duckdns.org` responde `301 Moved Permanently` → `https://biblio-tk.duckdns.org/`.
2. **Certificado TLS Let's Encrypt:** Emisor `Let's Encrypt (CN=YE2)`, sujeto `CN=biblio-tk.duckdns.org`, vigencia del `6 dic 2026` al `6 mar 2027`.
3. **Cabeceras de seguridad activas en `HTTP/2 200`:**
   - `strict-transport-security: max-age=31536000; includeSubDomains`
   - `x-content-type-options: nosniff`
   - `x-frame-options: SAMEORIGIN`
   - `referrer-policy: strict-origin-when-cross-origin`
   - `permissions-policy: camera=(self), microphone=(), geolocation=(), payment=(), usb=()`
   - `content-security-policy: default-src 'self'; script-src 'self' https://www.google.com/recaptcha/ ...; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`
4. **Bloqueo de documentación OpenAPI/Scalar (`/docs`):**
   ```json
   {"statusCode":404,"error":"Not Found","message":"La documentacion interactiva no esta disponible en produccion."}
   ```

---

## 4. Suite Complementaria `test/seguridad.e2e-spec.ts` (`bibliotk-backend#87`)

Complementa `autorizacion.e2e-spec.ts`, `mfa.e2e-spec.ts` y `password-reset.e2e-spec.ts` con **23 pruebas** que levantan la aplicación real (guards globales, Helmet, CORS y `ValidationPipe`) contra PostgreSQL:

| Bloque | Qué se envía | Resultado esperado |
| :--- | :--- | :--- |
| **A03 Inyección SQL** | `' OR 1=1 --`, `' OR '1'='1`, `'; DROP TABLE libros; --`, `%' UNION SELECT password_hash FROM usuarios --` en `GET /catalogo/libros?busqueda=`; `categoriaId=1 OR 1=1`. | `200` sin resultados, sin hashes en la respuesta y la tabla sigue existiendo; el filtro numérico responde `400`. |
| **A03 XSS almacenado** | `<script>alert("xss")</script>` y `<img src=x onerror=alert(1)>` como nombre y apellidos en `POST /usuarios/solicitud`. | `201`; se guarda el texto literal y vuelve como `application/json` con `X-Content-Type-Options: nosniff`. El escape lo hace Angular al interpolar. |
| **A01/A08 Mass assignment** | `rol: 'ADMIN'` o `estado: 'ACTIVO'` junto a una solicitud válida. | `400` (`property … should not exist`) y no se crea la cuenta. |
| **A07 JWT manipulado** | Token firmado con otra clave, token con `alg: none` y token de `LECTOR` con el rol cambiado a `ADMIN` conservando la firma. | `401` en los tres; el token legítimo funciona como control (`200` en `/auth/me`, `403` en `/usuarios`). |
| **A05 CORS** | Preflight y `GET` con `Origin: https://sitio-malicioso.example`. | Sin `Access-Control-Allow-Origin`; el primer origen de `CORS_ORIGIN` sí lo recibe. |
| **A07 Rate limit** | 6 `POST /auth/login` en un minuto desde la misma IP. | Cinco `401` y el sexto `429`. |
| **A05 `/docs`** | `configureApiDocs` con `NODE_ENV=production` y, como control, `development`. | `404` en producción y `200` fuera de ella. |
| **Monitoreo** | `GET /health/metrics` sin token, con `LECTOR` y con `ADMIN`. | `401`, `403` y `200` con uptime, peticiones por status, p50/p95 y BD `up`. |
| **Logging** | Un error no controlado y un login con contraseña real. | `500` con `{ statusCode, message, requestId }` sin stack; el stack queda en el log con el mismo `requestId`; los logs no contienen contraseñas ni JWT. |

> [!NOTE]
> **Evidencia:** [backend-seguridad-e2e.txt](./evidencias/backend-seguridad-e2e.txt) (23/23 en verde). La suite E2E completa, incluida esta, está en [backend-e2e-integracion.txt](./evidencias/backend-e2e-integracion.txt).
>
> **Fuera de alcance de esta suite:** inyección SQL en `/auth/login` y `/libros/inventario` (cubiertos por la parametrización de Drizzle y `sql-search.util.spec.ts`) y *mass assignment* en `PATCH /usuarios/:id` (mismo `ValidationPipe` global con `forbidNonWhitelisted`).

---

## 5. Referencias

- Documento anterior: [04 — Pruebas Funcionales / E2E](./04-pruebas-funcionales-e2e.md)
- Evidencia en producción: [produccion-https-check.txt](./evidencias/produccion-https-check.txt)
- Siguiente documento: [06 — Casos de Prueba](./06-casos-de-prueba.md)

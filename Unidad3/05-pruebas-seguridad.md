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
| **SEC-01** | **Autenticación y Manejo de Tokens JWT** | JWT firmado con `JWT_SECRET` ($\ge 16$ chars, recomendado $\ge 32$), expiración `8h`, validación de `password_actualizado_en` en `JwtStrategy`, separación estricta de *scopes* (`access`, `mfa_setup`, `mfa_login`). | `autorizacion.e2e-spec.ts` (sin token, JWT expirado `401`), `password-reset.e2e-spec.ts` (invalidación de JWT tras reset), `mfa.e2e-spec.ts` (token temporal MFA rechazado en API) + `seguridad.e2e-spec.ts` *(token malformado / firma alterada)*. | Implementada en E2E + suite `seguridad.e2e-spec.ts` `[PENDIENTE EVIDENCIA]` |
| **SEC-02** | **Autorización por Defecto y RBAC** | `JwtAuthGuard` y `RolesGuard` registrados como `APP_GUARD` globales en `AppModule`; solo rutas marcadas explícitamente con `@Public()` permiten acceso anónimo. | `autorizacion.e2e-spec.ts` (controlador sintético sin decoradores → `401`; matriz `403` entre `ADMIN`, `BIBLIOTECARIO` y `LECTOR`; `/health/metrics` exclusivo `ADMIN`). | Implementada (`autorizacion.e2e-spec.ts` + PR `backend#84`) |
| **SEC-03** | **IDOR / BOLA (Control de Propiedad Horizontal)** | Helper `assertPropietario` + validación de propietario en servicios de préstamos, multas, autopréstamo y credenciales: un `LECTOR` solo accede a sus propios recursos. | `autorizacion.e2e-spec.ts` (`LECTOR A` recibe `403` al consultar/modificar recursos de `LECTOR B`; `BIBLIOTECARIO`/`ADMIN` autorizados). | Implementada (`autorizacion.e2e-spec.ts`) |
| **SEC-04** | **Protección de Rutas (Frontend & Nginx)** | Frontend: `authGuard`, `roleGuard` y redirección en sesión expirada (`PR #128`). Nginx producción: bloqueo `404` de `/docs` (Scalar/OpenAPI) y restricción `limit_except GET HEAD { deny all; }` en `/uploads/`. | `app.routes.spec.ts`, `auth.interceptor.spec.ts` + `curl -sS https://biblio-tk.duckdns.org/docs` → **`404 Not Found`**. | **Verificado en Producción** ([produccion-https-check.txt](./evidencias/produccion-https-check.txt)) |
| **SEC-05** | **MFA / TOTP y Step-Up (`X-MFA-Proof`)** | Secretos TOTP cifrados con **AES-256-GCM** (`MFA_ENCRYPTION_KEY` de 32 bytes), 10 códigos de respaldo hasheados de un solo uso, bloqueo tras 5 intentos fallidos (`15 min`), prueba temporal `X-MFA-Proof` de **un solo uso** en acciones delicadas. | `mfa.e2e-spec.ts` (8 casos: enrolamiento, bloqueo `MFA_NOT_CONFIGURED`, no reutilización de `X-MFA-Proof`, prohibición de auto-reset, preservación tras reset de contraseña). | Implementada (`mfa.e2e-spec.ts` + `mfa-crypto.util.spec.ts`) |
| **SEC-06** | **Inyección SQL (SQLi)** | Consultas parametrizadas mediante **Drizzle ORM** y utilitario `sql-search.util.ts` que escapa comodines `LIKE`/`ILIKE`; sin concatenación de SQL dinámico. | `sql-search.util.spec.ts` + `seguridad.e2e-spec.ts` *(payloads `' OR '1'='1`, `UNION SELECT`, `--` en `/auth/login`, `/catalogo/libros`, `/libros/inventario` → sin errores `500` ni fuga de registros)*. | Unitaria ejecutada + E2E SQLi `[PENDIENTE EVIDENCIA]` |
| **SEC-07** | **XSS y Cabeceras de Seguridad HTTP** | **Helmet** en NestJS (`crossOriginResourcePolicy`, `X-Powered-By` eliminado) + **Nginx** `security-headers.conf`: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy` (`object-src 'none'`, `frame-ancestors 'self'`, `base-uri 'self'`, `form-action 'self'`, orígenes reCAPTCHA permitidos). Angular sanitiza plantillas por defecto. | `http-security.config.spec.ts` + `curl -sI https://biblio-tk.duckdns.org` + `seguridad.e2e-spec.ts` *(payload `<script>alert(1)</script>` devuelto como JSON seguro / rechazado)*. | **Headers Verificados en Producción** ([produccion-https-check.txt](./evidencias/produccion-https-check.txt)) |
| **SEC-08** | **CSRF y CORS Estricto** | Autenticación *stateless* por cabecera `Authorization: Bearer <jwt>` (sin cookies de sesión susceptibles a CSRF). `app.enableCors` restringido a lista explícita `CORS_ORIGIN`. | `http-security.config.spec.ts` + `seguridad.e2e-spec.ts` *(verificación de `Origin` no permitido sin `Access-Control-Allow-Origin` y rechazo de mutaciones sin `Bearer`)*. | Unitaria ejecutada + E2E CORS `[PENDIENTE EVIDENCIA]` |
| **SEC-09** | **Mass Assignment / Validación de Entrada** | `ValidationPipe` global con `whitelist: true`, `forbidNonWhitelisted: true` y `transform: true`; política de contraseña robusta obligatoria y validación de MIME/magic bytes en cargas a MinIO (`file-validation.util.ts`). | `usuario-validators.decorator.spec.ts`, `file-validation.util.spec.ts`, `seguridad.e2e-spec.ts` *(inyección de `rol: 'ADMIN'`, `estado: 'ACTIVO'` en registro/actualización → `400 Bad Request`)*. | Unitaria ejecutada + E2E Mass Assignment `[PENDIENTE EVIDENCIA]` |
| **SEC-10** | **Fuerza Bruta, Enumeración y Anti-Bot** | Doble capa de *rate limiting*: Nginx (`auth_login_limit` `5r/m`, `auth_limit` `20r/m`, `register_limit` `5r/m`, `catalog_public_limit` `10r/s`) + NestJS `ThrottlerGuard` (`100 req/min` global, `5/min` en login, `3/15min` en `password/solicitar`). Respuesta genérica anti-enumeración en recuperación de contraseña y **Google reCAPTCHA** en registro público. | `password-reset.e2e-spec.ts` (verifica `200` idéntico anti-enumeración y `429` en la 4ª solicitud), `recaptcha.service.spec.ts`, `flujos-criticos.e2e-spec.ts` (rechaza solicitud sin `recaptchaToken`). | Implementada en E2E y Nginx producción |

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

## 4. Diseño de Suite Complementaria `test/seguridad.e2e-spec.ts`

Para complementar las suites existentes (`autorizacion.e2e-spec.ts`, `mfa.e2e-spec.ts` y `password-reset.e2e-spec.ts`) con casos explícitos de inyección, manipulación de JWT, *mass assignment*, CORS y *rate limiting*, la suite dedicada `bibliotk-backend/test/seguridad.e2e-spec.ts` cubre:
- **JWT manipulados:** firma alterada, header `alg: none`, payload base64 corrupto (`401`).
- **Inyección SQL:** cadenas `' OR '1'='1`, `'; DROP TABLE usuarios;--`, `1' UNION SELECT null--` en login, catálogo y búsqueda de inventario (`401`/`200` controlado, nunca `500` ni bypass).
- **Mass Assignment:** envío de `{ "rol": "ADMIN", "estado": "ACTIVO" }` hacia `POST /usuarios/solicitud` y `PATCH /usuarios/:id` (`400 Bad Request` por `forbidNonWhitelisted`).
- **XSS y Content-Type:** payloads `<script>alert(document.cookie)</script>` en registro/búsqueda verificando cabeceras `X-Content-Type-Options: nosniff` y respuesta `application/json`.
- **CORS:** petición `Origin: https://evil.example.com` sin cabecera `Access-Control-Allow-Origin` en la respuesta.
- **Rate Limiting (`429`):** ráfaga controlada de 6 peticiones `POST /auth/login` desde la misma IP sintética verificando `429 Too Many Requests` en la 6ª.
- **Protección de `/health/metrics`:** `401` anónimo, `403` con `LECTOR`/`BIBLIOTECARIO`, `200` con `ADMIN`.

> [!NOTE]
> `[PENDIENTE EVIDENCIA]`: Ejecutar `seguridad.e2e-spec.ts` junto con la suite E2E completa y archivar el resultado en `evidencias/backend-seguridad-e2e.txt`.

---

## 5. Referencias

- Documento anterior: [04 — Pruebas Funcionales / E2E](./04-pruebas-funcionales-e2e.md)
- Evidencia en producción: [produccion-https-check.txt](./evidencias/produccion-https-check.txt)
- Siguiente documento: [06 — Casos de Prueba](./06-casos-de-prueba.md)

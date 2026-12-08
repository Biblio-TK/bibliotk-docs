# Pruebas Funcionales / End-to-End (E2E) — Biblio-TK v1.0.0

Este documento describe la cobertura de **pruebas funcionales y End-to-End (E2E)** sobre los casos de uso principales de **Biblio-TK**, incluyendo autenticación, recuperación de contraseña, rutas seguras por rol, MFA, catalogación, autopréstamo, circulación, multas y auditoría.

---

## 1. Inventario de Suites Funcionales / E2E

| Archivo de Suite (`bibliotk-backend/test/`) | Casos (`it`) | Alcance Funcional Cubierto | Estado |
| :--- | :---: | :--- | :--- |
| **`app.e2e-spec.ts`** | 2 | Smoke test de disponibilidad base (`GET /` y `GET /health` con ping real a PostgreSQL). | ✅ Ejecutada ([backend-e2e-integracion.txt](./evidencias/backend-e2e-integracion.txt)) |
| **`flujos-criticos.e2e-spec.ts`** | 12 | Ciclo completo: Login + matriz RBAC (`401/403/200`), solicitud inscripción con consentimiento y reCAPTCHA, dictamen a `ACTIVO`, emisión QR y consulta `mi-credencial`, catalogación ISBN (externo mockeado + `LOCAL_DB`) y manual, preview de ejemplar, préstamo + devolución con daño/multa y consulta en `logs_sistema`. | ✅ Ejecutada ([backend-e2e-integracion.txt](./evidencias/backend-e2e-integracion.txt)) |
| **`mfa.e2e-spec.ts`** | 8 | Flujo MFA completo: `LECTOR` sin MFA, enrolamiento obligatorio de personal (`mfa_setup`), códigos de respaldo de un solo uso, verificación *step-up* (`X-MFA-Proof`) con rechazo de reutilización y rechazo como Bearer, regeneración de 10 códigos, reinicio MFA de colaborador por `ADMIN` (prohibido reinicio propio) y comportamiento `MFA_ENFORCED=false` (`MFA_NOT_CONFIGURED`). | ✅ Ejecutada ([backend-e2e-integracion.txt](./evidencias/backend-e2e-integracion.txt)) |
| **`password-reset.e2e-spec.ts`** | 6 | Recuperación de contraseña self-service: respuesta genérica `200` anti-enumeración, almacenamiento de hash SHA-256 e invalidación de solicitudes previas + auditoría, rechazo de contraseña débil y tokens expirados (`400`), restablecimiento con invalidación inmediata de JWT previos (`401`) y nuevo login, preservación de MFA activo tras reset, y *rate limit* (`429`) a partir de la 4ª solicitud en 15 min. | ✅ Ejecutada ([backend-e2e-integracion.txt](./evidencias/backend-e2e-integracion.txt)) |
| **`autorizacion.e2e-spec.ts`** | 20 | Política *secure-by-default* (controlador sin decoradores exige JWT), matriz `401` sin token y con JWT expirado en todos los controladores, matriz `403` por rol (`ADMIN`/`BIBLIOTECARIO`/`LECTOR`), aislamiento por propietario (`LECTOR A` no accede a recursos de `LECTOR B`), endpoints públicos preservados y validación `MfaTokenGuard`. | ✅ Ejecutada ([backend-e2e-integracion.txt](./evidencias/backend-e2e-integracion.txt)) |
| **`seguridad.e2e-spec.ts`** | 23 | Vectores OWASP (SQLi en catálogo, XSS almacenado, *mass assignment*, JWT manipulado, CORS, rate limit `429`, `/docs` en producción), `/health/metrics` exclusivo `ADMIN` y logs sin secretos (`backend#87`, detalle en [05-pruebas-seguridad.md](./05-pruebas-seguridad.md)). | ✅ Ejecutada ([backend-seguridad-e2e.txt](./evidencias/backend-seguridad-e2e.txt)) |

---

## 2. Cobertura de Casos de Uso Críticos

### 2.1 Autenticación, Sesión y Rutas Seguras
- **Backend (`autorizacion.e2e-spec.ts` & `flujos-criticos.e2e-spec.ts`):**
  - El `AppModule` registra `JwtAuthGuard` y `RolesGuard` como `APP_GUARD` globales: cualquier endpoint nuevo que omita `@Public()` devuelve `401 Unauthorized` por defecto.
  - Se validan respuestas `401` ante ausencia de token, token expirado o credenciales erróneas en `/auth/login`.
  - Se validan respuestas `403 Forbidden` cuando un `LECTOR` intenta consultar rutas administrativas (`/usuarios`, `/libros/inventario`, `/prestamos`, `/auditoria/logs`) o cuando un `BIBLIOTECARIO` intenta acceder a auditoría o gestión exclusiva de `ADMIN`.
  - Se verifica aislamiento horizontal (*ownership*): `LECTOR A` obtiene `403` al intentar consultar préstamos, multas o solicitudes de autopréstamo pertenecientes a `LECTOR B`, mientras `BIBLIOTECARIO` y `ADMIN` sí pueden operar sobre ellos.
- **Frontend (`app.routes.ts`, `auth.guard.ts`, `auth.interceptor.ts` — PR #128):**
  - Las rutas `/admin/**`, `/bibliotecario/**` y `/lector/**` están protegidas por `authGuard` y `roleGuard('<ROL>')`.
  - Si el JWT expira en el navegador o el backend responde `401`, el interceptor limpia sesión y redirige a `/login` mostrando aviso explícito de sesión expirada.

### 2.2 Recuperación de Contraseña Self-Service
- **Flujo validado end-to-end (`password-reset.e2e-spec.ts` + PR `frontend#126` + `infra#24`):**
  1. Usuario ingresa su correo en `/recuperar-password` → `POST /auth/password/solicitar`.
  2. La API responde siempre `200 OK` con mensaje neutro para cuentas activas, pendientes o inexistentes (evitando enumeración de correos).
  3. Para cuentas activas, genera un token criptográfico aleatorio, guarda únicamente su hash SHA-256 en `tokens_recuperacion_password` con TTL de 30 minutos (`V9`), invalida tokens anteriores no usados del usuario y envía correo HTML/texto con enlace `/restablecer-password?token=...`.
  4. Al enviar nueva contraseña en `POST /auth/password/restablecer`: valida complejidad robusta (`STRONG_PASSWORD_MESSAGE`), consume el token (`usado_en`), actualiza `password_hash` con `bcrypt` y registra `password_actualizado_en = NOW()`.
  5. **Seguridad post-restablecimiento:** Cualquier JWT emitido antes de `password_actualizado_en` es rechazado con `401` por `JwtStrategy`, y si la cuenta tenía **MFA/TOTP habilitado**, este se mantiene activo sin permitir *bypass* del segundo factor.

### 2.3 Autenticación Multifactor (MFA / TOTP) y Step-Up
- Validado en `mfa.e2e-spec.ts`:
  - Personal (`ADMIN` y `BIBLIOTECARIO`) con `MFA_ENFORCED=true` recibe un token temporal `mfa_setup` que solo habilita `/auth/mfa/setup` y `/auth/mfa/activate` (rechazado en el resto de la API).
  - Las acciones sensibles (condonación de multas, edición/baja de inventario, dictamen/baja de personal y reinicio de MFA de colaborador) exigen cabecera `X-MFA-Proof` de **un solo uso** emitida por `POST /auth/mfa/step-up`.
  - Un `ADMIN` puede reiniciar el MFA de otro colaborador (limpiando credenciales y bloqueos por intentos fallidos, PR `backend#81`), pero no puede reiniciar su propio MFA.

### 2.4 Flujos Operativos de Biblioteca
- **Inscripción y Credencial QR:** Validación de aceptación de términos (`aceptaTerminos: true`), verificación de `recaptchaToken`, dictamen a `ACTIVO` y emisión de token QR único (`QR-BIBLIOTK-...`).
- **Catalogación y Portadas en MinIO:** Alta de lote con múltiples ejemplares y ubicaciones topográficas por ejemplar (`pasillo`/`estante`), cálculo/validación de `costo_estimado` (`$0–$50,000 MXN`), descarga de portadas externas hacia MinIO (`/uploads/portadas/...`) y fallback local SVG.
- **Autopréstamo, Renovaciones y Multas:** Creación de solicitud de autopréstamo pendiente, autorización obligatoria por bibliotecario, regla de **máximo 1 renovación** dentro de la ventana de **3 días previos al vencimiento**, devolución con detección de daño físico y aplicación automática de multa + auditoría en `logs_sistema`.
- **Modo Offline (Mostrador PWA):** Captura de operaciones sin conexión en `IndexedDB` y sincronización en lote al restablecer red (`POST /sync/batch`).

---

## 3. Trazabilidad Requerimientos Funcionales vs Suites E2E

| Requerimiento | Descripción Resumida | Cobertura Funcional / E2E |
| :--- | :--- | :--- |
| **RF-01 / RF-02 / RF-03** | Registro público, dictamen de solicitudes y credencial digital QR | `flujos-criticos.e2e-spec.ts` (§2) + `padron-page.component.spec.ts` |
| **RF-04 / RF-05 / RF-06** | Catalogación por ISBN/manual, gestión de ejemplares y bajas | `flujos-criticos.e2e-spec.ts` (§3) + `books.service.spec.ts` |
| **RF-07 / RF-08 / RF-09** | Préstamos, renovaciones, devoluciones y autopréstamo con validación | `flujos-criticos.e2e-spec.ts` (§4) + `prestamos.service.spec.ts` + `autoprestamo.service.spec.ts` |
| **RF-10 / RF-11 / RF-12 / RF-13** | Panel lector, catálogo público, ubicación y recomendaciones | `catalogo.service.spec.ts` + `mis-prestamos.service.spec.ts` + `autorizacion.e2e-spec.ts` |
| **RF-14 / RF-15 / RF-16** | Multas por retraso/daño, pago en efectivo, condonación y tarifas | `flujos-criticos.e2e-spec.ts` (§4) + `multas.service.spec.ts` |
| **RF-17** | Bitácora forense de auditoría (`logs_sistema`) | `flujos-criticos.e2e-spec.ts` (§5) + `password-reset.e2e-spec.ts` + `mfa.e2e-spec.ts` |
| **RF-18 / RF-19 / RF-20** | Modo offline PWA, IndexedDB y sincronización por lote | `offline-queue-db.service.spec.ts` + `offline-sync.service.spec.ts` + `sync-offline.service.spec.ts` |
| **RF-21 / RF-22 / RF-23** | MFA/TOTP, verificación *step-up*, recuperación MFA y recuperación de contraseña | `mfa.e2e-spec.ts` + `password-reset.e2e-spec.ts` + `autorizacion.e2e-spec.ts` |

---

## 4. Evidencias

- **Ejecutado sobre `origin/develop` (`e967dc6`):** 7 suites y **85 pruebas en verde** contra PostgreSQL 16 de `bibliotk-infra` con `V1..V11` ([backend-e2e-integracion.txt](./evidencias/backend-e2e-integracion.txt)). Se regenera con `evidencias/regenerar-evidencias.sh`.
- **Capturas de los flujos funcionales clave** (entorno local con el seed de desarrollo, mismas imágenes Docker y migraciones que producción; ver [`evidencias/GUIA_CAPTURAS.md`](./evidencias/GUIA_CAPTURAS.md)):

| Flujo | Requerimientos | Captura |
| :--- | :--- | :--- |
| Catálogo público y ficha de libro | RF-10 / RF-11 / RF-12 | [`ui-catalogo-publico.png`](./evidencias/capturas/ui-catalogo-publico.png) |
| Login y verificación MFA (TOTP o código de respaldo) | RF-21 / RF-22 | [`ui-login-mfa.png`](./evidencias/capturas/ui-login-mfa.png) |
| Recuperación de contraseña por correo | RF-23 | [`ui-recuperar-password.png`](./evidencias/capturas/ui-recuperar-password.png) |
| Panel del lector, credencial QR y autopréstamo | RF-03 / RF-09 / RF-10 | [`ui-lector-credencial-autoprestamo.png`](./evidencias/capturas/ui-lector-credencial-autoprestamo.png) |
| Mostrador, alta de material y modo offline | RF-04 / RF-07 / RF-18–RF-20 | [`ui-bibliotecario-mostrador-offline.png`](./evidencias/capturas/ui-bibliotecario-mostrador-offline.png) |
| Panel de administración (personal, tarifas, MFA, sesiones) | RF-14 / RF-16 / RF-21 | [`ui-admin-panel.png`](./evidencias/capturas/ui-admin-panel.png) |
| Bitácora de auditoría | RF-17 | [`ui-auditoria-logs.png`](./evidencias/capturas/ui-auditoria-logs.png) |

---

## 5. Referencias

- Documento anterior: [03 — Pruebas de Integración](./03-pruebas-integracion.md)
- Siguiente documento: [05 — Pruebas de Seguridad](./05-pruebas-seguridad.md)

# Pruebas Unitarias y Cobertura — Biblio-TK v1.0.0

Este documento describe la arquitectura, inventario de pruebas unitarias y métricas de cobertura (*code coverage*) tanto del **Backend (NestJS + Jest)** como del **Frontend (Angular 21 + Vitest)**.

---

## 1. Resumen Ejecutivo de Ejecución

| Repositorio | Framework | Suites / Archivos | Casos Totales | Estado | Cobertura Global (`Lines / Stmts / Branch / Funcs`) | Evidencia |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **`bibliotk-backend`** *(`origin/develop` `e967dc6`)* | Jest 30 + `ts-jest` | **52 / 52** | **430** | ✅ **100% Aprobadas** | `65.37%` / `65.17%` / `56.70%` / `56.35%` *(incluye repositorios BD y DTOs; servicios/guards 80–100%)* | [backend-unit-coverage.txt](./evidencias/backend-unit-coverage.txt) |
| **`bibliotk-frontend`** *(`origin/develop` `c680e4e`)* | Angular 21 + Vitest 4 (`jsdom`) + `@vitest/coverage-v8` | **70 / 70** | **657** | ✅ **100% Aprobadas** (CI) | `76.17%` / `76.33%` / `72.50%` / `78.03%` *(excluye cliente OpenAPI generado, dobles de prueba y `*.spec.ts`)* | [frontend-unit-coverage.txt](./evidencias/frontend-unit-coverage.txt), [frontend-unit-tests.txt](./evidencias/frontend-unit-tests.txt) |

> [!NOTE]
> El promedio global del backend (`65.17% Stmts`) incluye archivos declarativos (`*.module.ts`, `seed.ts`, `migrate-external-covers.ts`, `mfa-reset.ts` y los `*.repository.ts` Drizzle ORM) cuya cobertura SQL transaccional se valida directamente mediante las **pruebas de integración y E2E contra PostgreSQL real** ([03-pruebas-integracion.md](./03-pruebas-integracion.md)). En controladores, guards, utilidades y servicios de dominio, la cobertura alcanza **75% a 100%**.

---

## 2. Pruebas Unitarias en Backend (`bibliotk-backend`)

### 2.1 Configuración Técnica
- **Runner:** Jest `30.0.0` con `ts-jest`, `rootDir: "src"`, `testRegex: ".*\\.spec\\.ts$"`, `testEnvironment: "node"`.
- **Aislamiento:** Repositorios Drizzle ORM, clientes S3 (MinIO), `MAIL_TRANSPORTER` (Nodemailer) y proveedores HTTP externos (Google Books / OpenLibrary / Crossref / Google reCAPTCHA) se reemplazan con dobles deterministas (`jest.fn()`).
- **Comandos:**
  ```bash
  npm run test       # Ejecución estándar de las 52 suites
  npm run test:cov   # Ejecución con reporte de cobertura en ./coverage/
  ```

### 2.2 Desglose Real de Cobertura por Módulo (Ejecución `e967dc6`, `origin/develop`)

| Módulo / Capa | Archivos `.spec.ts` | `% Stmts` | `% Branch` | `% Funcs` | `% Lines` | Funciones / Clases Críticas Validadas |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **`src/` (App y Salud)** | 1 | `100%` (`controller`/`service`) | `75–100%` | `100%` | `100%` | `AppController`, `AppService` (`getHello`, `checkHealth`). |
| **`src/config/`** | 2 | `95.91%` | `97.05%` | `100%` | `95.91%` | `env.validation.ts` (Zod), `http-security.config.ts` (Helmet, CORS, `ValidationPipe`). |
| **`src/auth/guards/` & `strategies/`** | 2 | `100%` | `88.88–90.9%` | `100%` | `100%` | `JwtAuthGuard` (`@Public()`), `RolesGuard`, `JwtStrategy` (invalidación por `password_actualizado_en`). |
| **`src/auth/utils/`** | 1 | `100%` | `100%` | `100%` | `100%` | `assertPropietario` (aislamiento estricto entre usuarios `LECTOR` y personal). |
| **`src/auth/` (Login, Reset, Sesiones y Pregunta secreta)** | 4 | `87.15%` (`auth.service`) / `100%` (`controller`, `sesiones.service`, `pregunta-seguridad.service`) | `73.5–91.52%` | `76.92–100%` | `86.91–100%` | `AuthService`, `AuthController` (login, `password/solicitar`, `password/restablecer`, `password/pregunta`, `me`, `logout`), `SesionesService` (multisesión y cierre remoto, `backend#85`), `PreguntaSeguridadService` (recuperación por pregunta secreta, `backend#86`). |
| **`src/auth/mfa/`** | 5 | `84.61–97.5%` | `77.66–78.12%` | `69.64–100%` | `84.21–97.22%` | `MfaService`, `MfaController`, `MfaGuard`, `MfaTokenGuard`, `mfa-crypto.util.ts` (AES-256-GCM y TOTP). |
| **`src/modules/mail/`** | 1 | `100%` (`service`/`template`) | `50–78.57%` | `100%` | `100%` | `MailService`, plantilla HTML/texto de recuperación de contraseña. |
| **`src/modules/books/`** | 5 | `77.27–92.43%` | `70.90–79.16%` | `90–98%` | `77.46–92.38%` | `BooksController`, `BooksService`, `IsbnMetadataProvider`, `isbn.util.ts`, `books.repository.spec.ts`. |
| **`src/modules/catalogo/`** | 3 | `87.93–95.06%` | `78.18–81.48%` | `82.6–93.75%` | `88.88–94.8%` | `CatalogoController`, `CatalogoService`, filtros por disponibilidad/categoría, recomendaciones. |
| **`src/modules/prestamos/`** | 3 | `84.00–97.14%` | `75–79.27%` | `58.62–90%` | `84.71–96.96%` | `PrestamosController`, `PrestamosService` (alta, devolución, daño, límite 1 renovación en ventana de 3 días). |
| **`src/modules/autoprestamo/`** | 3 | `77.16–96%` | `70–75%` | `66.66–83.33%` | `78.94–95.65%` | `AutoprestamoController`, `AutoprestamoService` (solicitud pendiente, autorización, cancelación). |
| **`src/modules/circulacion/`** | 2 | `81.25%` (`service`) | `80%` (`service`) | `66.66%` | `84.61%` | `CirculacionService`, `CirculacionRepository` (expediente lector y credencial). |
| **`src/modules/multas/`** | 2 | `73.93–88.88%` | `62.06–75%` | `60–85.71%` | `75–88.23%` | `MultasController`, `MultasService` (cálculo retraso, pago efectivo, condonación, topes `31` días / `$100 MXN`). |
| **`src/modules/usuarios/`** | 5 | `71.98–96.66%` | `66.9–78%` | `73.68–100%` | `72.08–96.55%` | `UsuariosController`, `UsuariosService`, `RecaptchaService`, `usuario-validators.decorator.ts`. |
| **`src/modules/sync-offline/`** | 2 | `79.31–100%` | `64.51–75%` | `100%` | `79.85–100%` | `SyncOfflineController`, `SyncOfflineService` (procesamiento por lote e idempotencia). |
| **`src/modules/storage/`** | 2 | `76.47–100%` | `56.86–69.23%` | `78.94–100%` | `77.22–100%` | `StorageController`, `StorageService`, `file-validation.util.ts` (límite 5 MB, MIME y magic bytes). |
| **`src/modules/auditoria/`** | 1 | `75%` (`service`) / `93.33%` (`utils`) | `60–79.16%` | `77.77–100%` | `73.91–93.33%` | `AuditoriaService`, `contexto-auditoria.util.ts`. |
| **`src/database/` (Schemas/Utils)** | 4 | `100%` (`sql-search.util`) | `100%` | `100%` | `100%` | `autoprestamo.schema.spec.ts`, `books.schema.spec.ts`, `circulacion.schema.spec.ts`, `sql-search.util.ts`. |
| **`src/common/observability/`** *(`backend#87`)* | 3 | `79.86%` | `69.23%` | `81.81%` | `80.91%` | `MetricsService` y `HttpLoggingMiddleware` `100%`, `HttpExceptionFilter` `93.75%`, `request-id.util` `100%`. `ObservabilityController`, `ObservabilityModule` y `JsonLogWriter` (escritura a `stdout`) se ejercitan en `seguridad.e2e-spec.ts`. |

> [!TIP]
> El registro completo de las 52 suites y el detalle línea por línea de cobertura se encuentra archivado en [`evidencias/backend-unit-coverage.txt`](./evidencias/backend-unit-coverage.txt).

---

## 3. Pruebas Unitarias en Frontend (`bibliotk-frontend`)

### 3.1 Configuración Técnica y Cobertura Objetivo
- **Runner:** `@angular/build:unit-test` respaldado por **Vitest ~4.0.8** (`vitest.config.ts` con entorno `jsdom` y `fake-indexeddb` para pruebas de cola *offline*).
- **Estándar de Cobertura (`@vitest/coverage-v8`):**
  - Configurado en `angular.json` (`frontend#131`): `coverageInclude: src/app/**/*.ts`, reporteros `text`, `text-summary`, `json-summary` y `html`, y exclusión del cliente autogenerado por `ng-openapi-gen` (`src/app/core/api/**`), los dobles de prueba (`src/app/core/auth/testing/**`) y los `*.spec.ts`.
  - Comando estándar: `npm run test:cov` (`ng test --watch=false --coverage`); el reporte HTML queda en `coverage/bibliotk-frontend/index.html` y la CI lo publica como artefacto `frontend-coverage`.

### 3.2 Cobertura Funcional de los 70 Archivos `.spec.ts`

1. **Núcleo de Autenticación, Seguridad y Sesión (`src/app/core/auth/`):**
   - `auth.service.spec.ts`, `auth.interceptor.spec.ts`, `mfa-step-up.service.spec.ts`, `mfa-step-up.interceptor.spec.ts`, `mfa-step-up-dialog.component.spec.ts`, `login.component.spec.ts`, `registro.component.spec.ts`, `registro-solicitud.component.spec.ts`, `mfa-seguridad-card.component.spec.ts`, `app.routes.spec.ts` *(y pantallas de recuperación de contraseña integradas en PR #126, detección de sesión expirada en PR #128, `sesiones-activas.component.spec.ts` en PR #138 y `pregunta-seguridad-card.component.spec.ts` en PR #139)*.
2. **Modo Offline y Servicios Core (`src/app/core/services/`):**
   - `offline-queue-db.service.spec.ts` (persistencia real en `fake-indexeddb`), `offline-sync.service.spec.ts` (reintentos y sincronización por lote), `connectivity-observer.service.spec.ts`, `recaptcha.service.spec.ts`, `book-catalog.service.spec.ts`.
3. **Catálogo Público y Lector (`src/app/features/catalogo/`, `lector/`, `autoprestamo/`):**
   - `catalogo.component.spec.ts`, `catalogo-publico.service.spec.ts`, `lector-dashboard.component.spec.ts`, `credencial-page.component.spec.ts`, `mi-credencial.service.spec.ts`, `mis-prestamos.service.spec.ts`, `mis-multas.service.spec.ts`, `autoprestamo-page.component.spec.ts`, `autoprestamo.service.spec.ts`, `ticket-autoprestamo.spec.ts`, `validar-autoprestamo.component.spec.ts`.
4. **Operación Bibliotecario, Catalogación y Multas (`src/app/features/bibliotecario/`, `catalogacion/`, `circulacion/`, `multas/`, `usuarios/`, `admin/`):**
   - `bibliotecario-dashboard.component.spec.ts` (selección/edición de ejemplares sin `NG01352`), `sync-panel.component.spec.ts`, `ejemplares-sedes.component.spec.ts`, `notificaciones-circulacion.component.spec.ts`, `barcode-scanner-modal.component.spec.ts`, `mostrador-circulacion.service.spec.ts`, `padron-page.component.spec.ts` (24 tests de dictamen, validaciones y captura fotográfica), `dictamen-dialog.component.spec.ts`, `configuracion-tarifas.component.spec.ts`, `multas-panel.component.spec.ts`, `solicitudes-registro.component.spec.ts`, `admin-dashboard.component.spec.ts`, `auditoria-logs.component.spec.ts`.
5. **Componentes Compartidos, Directivas y Validadores (`src/app/shared/`):**
   - `book-card`, `availability-badge`, `site-navbar`, `captura-foto`, `theme-toggle`, `bloquear-cierre-dialogo.directive`, `book-cover-fallback.directive`, `archivo-url`, `usuario.validators.spec.ts` (20 tests de contraseña robusta y topes).

### 3.3 Evidencias de Ejecución

- **Ejecución con cobertura sobre `origin/develop` (`c680e4e`):** **70 archivos `.spec.ts`, 657 tests aprobados, 0 fallidos** en la CI (GitHub Actions, paso *Run unit tests with coverage*; el número de corrida está en el encabezado de [`frontend-unit-tests.txt`](./evidencias/frontend-unit-tests.txt)). Cobertura global: `76.33%` statements, `72.50%` branches, `78.03%` functions y `76.17%` lines ([`frontend-unit-coverage.txt`](./evidencias/frontend-unit-coverage.txt)). La CI publica además el reporte HTML como artefacto `frontend-coverage`.
- **Corrida local:** con la corrección de `BUG-019` (`testTimeout: 15_000`, PR `frontend#135`) `npm run test:cov` también pasa `657/657` en local; la captura del reporte HTML se tomó de esa corrida (las cifras locales difieren en décimas de la CI por el orden de ejecución de v8).
- **Reportes HTML de cobertura:**

  ![Reporte HTML de cobertura del backend](./evidencias/capturas/coverage-backend-html.png)

  ![Reporte HTML de cobertura del frontend](./evidencias/capturas/coverage-frontend-html.png)

---

## 4. Referencias

- Evidencia Backend: [backend-unit-coverage.txt](./evidencias/backend-unit-coverage.txt)
- Evidencia Frontend: [frontend-unit-tests.txt](./evidencias/frontend-unit-tests.txt) y [frontend-unit-coverage.txt](./evidencias/frontend-unit-coverage.txt)
- Siguiente documento: [03 — Pruebas de Integración](./03-pruebas-integracion.md)

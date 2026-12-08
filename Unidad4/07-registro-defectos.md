# Registro y Gestión de Defectos (Bugs) — Biblio-TK v1.0.0

Este documento presenta el proceso de gestión de defectos y el **registro real de bugs e incidencias** detectados durante el desarrollo, pruebas, auditoría de seguridad y despliegue de **Biblio-TK**, con trazabilidad directa hacia **GitHub Issues** y **Pull Requests** de los tres repositorios (`bibliotk-backend`, `bibliotk-frontend`, `bibliotk-infra`).

---

## 1. Proceso de Gestión y Ciclo de Vida de Defectos

```mermaid
flowchart LR
  A["Deteccion (Prueba / Revision / CI)"] --> B["Issue en GitHub (etiqueta bug / security)"]
  B --> C["Triaje: Severidad + Responsable"]
  C --> D["Rama fix/... + Correccion + Pruebas"]
  D --> E["Pull Request + CI Develop en Verde"]
  E --> F["Merge a develop y Cierre Automatico"]
```

### Escala de Severidad
- **Crítica:** Vulnerabilidad de seguridad explotable (bypass de autenticación/RBAC, suplantación de identidad) o caída total de producción.
- **Alta:** Falla grave de integridad de datos, pérdida de flujo operativo principal (modo *offline*, subida de archivos, bloqueo de despliegue CD) o riesgo de seguridad alto.
- **Media:** Validación incompleta, fallo visual/funcional con alternativa parcial, inconsistencia menor entre capas o incompatibilidad de entorno.
- **Baja:** Defectos cosméticos, contraste UI/accesibilidad menor o ajustes de texto.

---

## 2. Registro Real de Defectos (Cerrados y Abiertos al 8 de diciembre de 2026)

| ID | Repo / Issue o PR | Descripción del Defecto | Severidad | Pasos para Reproducir (Resumen) | Estado | Resolución y Seguimiento |
| :---: | :--- | :--- | :---: | :--- | :---: | :--- |
| **BUG-001** | `backend#76` / PR `#84` | Endpoints sin decoradores explícitos de autorización quedaban expuestos o sin validación estricta de propietario (`LECTOR` accediendo a recursos de terceros). | **Crítica** | 1. Definir un endpoint sin `@UseGuards`.<br>2. Consultar préstamo/multa de otro `LECTOR` enviando su UUID. | ✅ **Cerrado** | `JwtAuthGuard` y `RolesGuard` configurados como `APP_GUARD` globales (*secure-by-default*) + helper `assertPropietario` + `autorizacion.e2e-spec.ts` (8 dic 2026). |
| **BUG-002** | `backend#22` / PR `#33` | Posible *spoofing* del identificador de operador en dictamen de usuarios y gestión de multas al aceptarse desde payload en lugar de sesión JWT. | **Crítica** | 1. Enviar `aprobadoPorId` distinto al usuario autenticado en payload de dictamen/multa. | ✅ **Cerrado** | Identidad del operador tomada exclusivamente de `@CurrentUser()` del JWT (`PR #33`, 30 nov 2026; acompañado de `frontend#46`). |
| **BUG-003** | `backend#21` / PR `#32` | Endpoints de `BooksController` y consulta de credencial/QR carecían de guardas JWT y restricción RBAC completa. | **Crítica** | 1. Invocar rutas administrativas de libros o credenciales sin token o como `LECTOR`. | ✅ **Cerrado** | Aplicados `JwtAuthGuard`, `RolesGuard` y `@Roles(...)` en `BooksController` y endpoints de credenciales (`PR #32`, 30 nov 2026). |
| **BUG-004** | `backend#66` / PR `#70` + `frontend#86` / PR `#104` | Cuando `MFA_ENFORCED=false`, un operador sin MFA habilitado podía intentar acciones sensibles sin recibir bloqueo estructurado `MFA_NOT_CONFIGURED`. | **Alta** | 1. Iniciar sesión como bibliotecario sin MFA con `MFA_ENFORCED=false`.<br>2. Intentar acción con `@RequireMfa`. | ✅ **Cerrado** | `MfaGuard` bloquea explícitamente con `MFA_NOT_CONFIGURED` y el interceptor Angular redirige al usuario a configurar su MFA (`7 dic 2026`). |
| **BUG-005** | `backend#24` / PR `#34` | Doble generación de multa `RETRASO`, falta de visibilidad en préstamos `VENCIDO` y condiciones de carrera en concurrencia de préstamos. | **Alta** | 1. Ejecutar sincronización de retrasos sobre préstamo ya multado o solicitar préstamo concurrente del mismo ejemplar. | ✅ **Cerrado** | Corrección transaccional con bloqueo pesimista e idempotencia en `PrestamosService` y `MultasService` (`PR #34`, 30 nov 2026). |
| **BUG-006** | `frontend#116` / PR `#127` | El modo *offline* del mostrador presentaba fallos al consultar cachés locales y sincronizar operaciones por lote tras recuperación de red. | **Alta** | 1. Cortar conexión en mostrador.<br>2. Consultar catálogos/usuarios en caché y encolar operación para sincronizar al reconectar. | ✅ **Cerrado** | Restaurado soporte PWA, almacenamiento en caché de consultas y sincronización por lote con `POST /sync/batch` (`8 dic 2026`). |
| **BUG-007** | `frontend` PR `#81` | En producción tras Nginx, `apiUrl` no apuntaba a `/api` y las reglas CSP bloqueaban peticiones o scripts requeridos. | **Alta** | 1. Desplegar build de producción detrás de Nginx HTTPS.<br>2. Intentar login o cargar reCAPTCHA. | ✅ **Cerrado** | `apiUrl` unificado a `/api` y directivas CSP alineadas en `nginx/snippets/security-headers.conf` (`4 dic 2026`, junto a `infra#13`). |
| **BUG-008** | `frontend#56` / PR `#77` | Subir portadas en Base64 dentro del JSON provocaba errores `413 Payload Too Large` y el botón de aplicar portada por URL no respondía. | **Alta** | 1. Capturar imagen de alta resolución en catalogación y guardar libro. | ✅ **Cerrado** | Migración de carga multipart a MinIO (`POST /storage/upload`) y activación del flujo de aplicación por URL (`4 dic 2026`). |
| **BUG-009** | `frontend#47` / PR `#65` | Error Angular `NG01352` al seleccionar y modificar ejemplares dentro del modal de inventario. | **Alta** | 1. Abrir modal de edición de ejemplares en dashboard bibliotecario y seleccionar un ejemplar. | ✅ **Cerrado** | Corregido manejo reactivo y autoselección de ejemplares con pruebas en `bibliotecario-dashboard.component.spec.ts` (`4 dic 2026`). |
| **BUG-010** | `backend#78` / PR `#82` | Las portadas obtenidas por ISBN se guardaban como URLs externas sujetas a caídas, bloqueos *hotlink* o errores CORS. | **Media** | 1. Dar de alta un libro consultado por ISBN.<br>2. Revisar `portadaUrl` almacenada en BD. | ✅ **Cerrado** | `BooksService` descarga la imagen externa validada y la persiste en MinIO bajo `/uploads/portadas/...` (`8 dic 2026`). |
| **BUG-011** | `backend#79` / PR `#80` | Los parámetros globales (`DIAS_PRESTAMO_DEFAULT`, `MONTO_MULTA_DIARIA`) no validaban topes máximos en backend (`31 días` y `$100 MXN`). | **Media** | 1. Enviar `PATCH /multas/configuracion/DIAS_PRESTAMO_DEFAULT` con `365`. | ✅ **Cerrado** | Validación estricta de rangos en DTO/servicio (`1–31` días y `$0–$100 MXN`) (`8 dic 2026`). |
| **BUG-012** | `frontend#89` / PR `#103` | La cámara web permanecía encendida (`MediaStream` activo) tras capturar la foto de portada en catalogación. | **Media** | 1. Abrir cámara para captura de portada, tomar foto y cerrar modal. | ✅ **Cerrado** | Liberación inmediata de `MediaStreamTrack.stop()` tras la captura (`7 dic 2026`). |
| **BUG-013** | `frontend#92` / PR `#113` | El buscador del panel de bibliotecario y los filtros del Inventario General no filtraban correctamente los resultados. | **Media** | 1. Escribir término o cambiar filtros de estado/categoría en Inventario General. | ✅ **Cerrado** | Activado buscador global con atajo y conexión real de filtros a `GET /libros/inventario` (`7 dic 2026`). |
| **BUG-014** | `infra` PR `#20` (`c2964eb`) | Fallo de compatibilidad en servidor ARM64 al ejecutar el contenedor de migraciones Flyway. | **Media** | 1. Ejecutar `docker compose run flyway migrate` en VPS ARM64. | ⚪ **No aplica en `v1.0.0`** | La corrección (`flyway/flyway:10.22.0` multi-arquitectura) está en el PR `infra#20`, **abierto sin mergear**. Producción corre en una VPS `x86_64` (imágenes `linux/amd64`, `backend#64`) donde `flyway/flyway:10-alpine` funciona: el run `48112496692` aplicó `V10` y `V11`. Se retomará si se despliega en un servidor ARM64. |
| **BUG-015** | `infra` Run `#47992505642` | **Fallo de CD en VPS:** Al desplegar `PR #25` (`V9__password_reset.sql`), `docker compose -f docker-compose.prod.yml config -q` falló porque `.env.prod` en la VPS no tenía aún `FRONTEND_URL` ni `SMTP_HOST`. | **Alta** | 1. Ejecutar `./scripts/deploy-vps.sh infra` tras mergear `infra#24` sin actualizar `.env.prod` en VPS. | ✅ **Cerrado** | Se agregaron `FRONTEND_URL` y `SMTP_*` a `.env.prod` en la VPS. El despliegue de `infra` del 8 dic 2026 (Run [`48106275829`](https://github.com/Biblio-TK/bibliotk-infra/actions/runs/48106275829)) validó Compose y Flyway reporta *Current version of schema "public": 9 … up to date*. |
| **BUG-016** | `frontend#121` / PR `#134` | En alta de material, si la portada externa de ISBN falla (404, *referrer* o pixel `1×1` de Open Library), la caja queda vacía sin placeholder ni limpieza en borrador. | **Media** | 1. Buscar ISBN cuya URL externa falle o devuelva imagen `1×1` en `book-ingestion-page`. | ✅ **Cerrado** | `referrerpolicy="no-referrer"`, manejador `(error)` y validación `naturalWidth <= 1` con fallback `/images/book-placeholder.svg` en la vista previa del alta (`PR #134`, 8 dic 2026). |
| **BUG-017** | `frontend#122` / PR `#136` | La edición *inline* de `configuracion-tarifas.component.ts` solo valida formato numérico sin validar los topes de negocio (`1–31` días y `$0–$100 MXN`). | **Media** | 1. Editar parámetro global e ingresar `365` días o `$5000`; el botón Guardar permanece habilitado. | ✅ **Cerrado** | Mapa de límites alineado a `backend#79`, texto de ayuda y botón Guardar deshabilitado fuera de rango (`PR #136`, 8 dic 2026). |
| **BUG-018** | `frontend#123` / PR `#137` | Inputs en modo noche del panel de administración (`configuracion-tarifas`) muestran fondo blanco (`focus:bg-white`) con texto claro (`dark:text-slate-100`). | **Baja** | 1. Activar tema oscuro (`[data-theme='dark']`), abrir Configuración y enfocar el input *inline*. | ✅ **Cerrado** | Clases condicionales con variantes `dark:focus:bg-slate-900` y contraste AA en los inputs *inline* de configuración (`PR #137`, 8 dic 2026, por `Davidjonatan`). |
| **BUG-019** | `frontend` PR `#135` (sin issue) | Con cobertura v8 activa (`npm run test:cov`), dos pruebas pesadas superan el límite de `5000 ms` de Vitest en máquinas locales cargadas: `PersonalAdminComponent › valida campos obligatorios y contraseña débil…` (`5.9–6.2 s`) y `BibliotecarioDashboard › abre la edición directa de un ejemplar…` (`5.4 s`). Sin cobertura tardan `~2 s` y pasan; en la CI de `develop` (runner de GitHub) pasaban las 627. Es una prueba inestable, no un fallo funcional. | **Baja** | 1. En `origin/develop` (`31f04e3`) ejecutar `npm run test:cov` en una máquina con 16 hilos.<br>2. Observar `Test timed out in 5000ms` en esas dos pruebas (3 de 3 corridas locales del 8 dic 2026). | ✅ **Cerrado** | Detectado al regenerar evidencias de Unidad 4. Corrección `testTimeout: 15_000` en `vitest.config.ts` (`PR #135`, mergeado en `develop`). Una prueba de control de `7 s` pasa con el cambio y falla sin él (`Test timed out in 5000ms`). Tras el merge, `npm run test:cov` en local sobre `c680e4e` pasa `70/70` archivos y `657/657` pruebas. |

*(Nota: Otros bugs menores resueltos en ciclos previos —`backend#25, #28, #40, #46, #47, #48, #49, #59` y `frontend#21, #23, #25, #26, #29, #30, #31, #49, #50, #51, #53, #54, #93`— constan completos en [`evidencias/github-issues-bugs.txt`](./evidencias/github-issues-bugs.txt)).*

---

## 3. Métricas de Seguimiento de Defectos

| Indicador | Backend | Frontend | Infraestructura | Total |
| :--- | :---: | :---: | :---: | :---: |
| **Issues `bug` / `security` cerradas (Nov–Dic 2026)** | 24 | 24 | 7 | **55** |
| **Defectos / Bugs abiertos en seguimiento (8 dic 2026)** | 0 | 0 (`#121–#123` y `BUG-019` cerrados) | 0 (`BUG-015` cerrado) | **0** |
| **Defectos Críticos abiertos** | 0 | 0 | 0 | **0** |

---

## 4. Evidencias de Seguimiento

- Listado real extraído de GitHub (`gh issue list` y `gh pr list`): [`evidencias/github-issues-bugs.txt`](./evidencias/github-issues-bugs.txt)
- Fallo de CD en VPS (`Run #47992505642`) y su corrección (`Run #48106275829`): [`evidencias/github-ci-runs.txt`](./evidencias/github-ci-runs.txt)
- Única issue abierta en los repos de código: `infra#6` (monitoreo continuo, mejora sin etiqueta `bug`).
- Tablero de issues en GitHub (bugs cerrados del frontend, issues cerradas del backend e issues de infraestructura):

  ![Tablero de issues en GitHub](./evidencias/capturas/github-issues-tablero.png)

---

## 5. Referencias

- Documento anterior: [06 — Casos de Prueba](./06-casos-de-prueba.md)
- Siguiente documento: [08 — CI/CD y Automatización de Pruebas](./08-ci-cd.md)

# Proceso de Liberación (Release) — Biblio-TK v1.0.0

Este documento formaliza el **proceso de liberación de software** de **Biblio-TK**: esquema de versionado semántico (**SemVer**), etiquetas (*tags*), registro de cambios (**CHANGELOG**), *checklist* de liberación, estrategia de despliegue y plan de *rollback*.

---

## 1. Política de Versionado (SemVer y Etiquetas Git)

Biblio-TK adopta **Semantic Versioning 2.0.0** (`MAJOR.MINOR.PATCH`) de forma sincronizada entre sus cuatro repositorios (`bibliotk-backend`, `bibliotk-frontend`, `bibliotk-infra`, `bibliotk-docs`):

- **`MAJOR` (`1.x.x`):** Cambios incompatibles en API REST/OpenAPI, esquema SQL o arquitectura de despliegue.
- **`MINOR` (`x.1.x`):** Nuevas funcionalidades retrocompatibles (ej. MFA, autopréstamo con autorización, recuperación de contraseña).
- **`PATCH` (`x.x.1`):** Correcciones de bugs, ajustes de seguridad o parches de UI/infraestructura sin cambios de contrato incompatibles.

### Convención de Etiquetas y Artefactos
- **Etiqueta Git anotada:** `v1.0.0` creada sobre `main` tras integrar `develop` mediante Pull Request.
- **Versiones de paquetes:** `package.json` en `bibliotk-backend` y `bibliotk-frontend` fijados en `"version": "1.0.0"`.
- **Imágenes Docker en GHCR:** la CI publica `ghcr.io/biblio-tk/bibliotk-backend` y `ghcr.io/biblio-tk/bibliotk-frontend` en cada push a `develop` con dos etiquetas:
  - `develop` (la que despliega la VPS)
  - `sha-<commit>` (inmutable, para *rollback*)

  La CI no publica una etiqueta de imagen `v1.0.0`: la imagen de la versión es la `sha-<commit>` del commit de `develop` que se integró a `main` (ver sección 1.1).

### Procedimiento de Etiquetado y Release (Estándar `v1.0.0`)

```bash
# En cada repositorio (tras integrar develop -> main con CI en verde):
git checkout main && git pull origin main
git tag -a v1.0.0 -m "Biblio-TK v1.0.0"
git push origin v1.0.0
gh release create v1.0.0 --title "Biblio-TK v1.0.0" --notes-file <sección [1.0.0] del CHANGELOG.md>
```

### 1.1 Release `v1.0.0` publicado (8 de diciembre de 2026)

| Repositorio | Versión | Tag y GitHub Release | CHANGELOG | Imagen en producción |
| :--- | :---: | :--- | :--- | :--- |
| `bibliotk-backend` | `1.0.0` | [`v1.0.0`](https://github.com/Biblio-TK/bibliotk-backend/releases/tag/v1.0.0) | [`CHANGELOG.md`](https://github.com/Biblio-TK/bibliotk-backend/blob/main/CHANGELOG.md) | `ghcr.io/biblio-tk/bibliotk-backend:sha-e422f1d` |
| `bibliotk-frontend` | `1.0.0` | [`v1.0.0`](https://github.com/Biblio-TK/bibliotk-frontend/releases/tag/v1.0.0) | [`CHANGELOG.md`](https://github.com/Biblio-TK/bibliotk-frontend/blob/main/CHANGELOG.md) | `ghcr.io/biblio-tk/bibliotk-frontend:sha-db28745` |
| `bibliotk-infra` | — | [`v1.0.0`](https://github.com/Biblio-TK/bibliotk-infra/releases/tag/v1.0.0) | [`CHANGELOG.md`](https://github.com/Biblio-TK/bibliotk-infra/blob/main/CHANGELOG.md) | Flyway en `V11` (run `48112496692`) |

El corte se hizo con todos los issues del alcance integrados en `develop`: multisesión (`backend#85`, `frontend#129`), pregunta secreta (`backend#86`, `frontend#130`, `infra#26`), README del backend (`backend#88`) y los bugs `frontend#121–#123`. `infra#6` (script de monitoreo continuo y guía on-premise) queda **fuera de `v1.0.0`**. En cada repo se subió la versión y se agregó `CHANGELOG.md` por PR a `develop` (`backend#94`, `frontend#140`, `infra#29`), el CD desplegó esos commits en la VPS y `develop` se integró a `main` por PR sin conflictos (`backend#95`, `frontend#141`, `infra#30`). El tag anotado `v1.0.0` apunta al merge en `main` (`bacc8c6`, `e314993`, `6d15f7b`) y su contenido es el mismo que el de las imágenes desplegadas.

![GitHub Release v1.0.0](./evidencias/capturas/github-release-v1.png)

---

## 2. CHANGELOG Consolidado (`v1.0.0` — 8 de diciembre de 2026)

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/).

### `[1.0.0]` — Liberación Inicial de Producción (MVP Completo)

#### Added (Nuevas Funcionalidades)
- **Autenticación Multifactor (MFA/TOTP) y Step-Up:** Enrolamiento TOTP cifrado con AES-256-GCM, 10 códigos de respaldo de un solo uso, prueba `X-MFA-Proof` para acciones delicadas, consulta de estado MFA del personal y reinicio administrativo (`backend#54/#55/#56/#77`, `infra#15`, `frontend#120`).
- **Recuperación de Contraseña Self-Service:** Migración `V9__password_reset.sql`, envío SMTP con Nodemailer (y Mailpit en desarrollo), tokens SHA-256 de un solo uso con expiración de 30 min, invalidación automática de JWT previos (`password_actualizado_en`) y vistas en Angular (`infra#24`, `backend#75`, `frontend#118`). Segundo método por **pregunta secreta** (`V11`): respuesta guardada como hash, anti-enumeración, bloqueo tras 5 fallos y MFA para el personal (`infra#26`, `backend#86`, `frontend#130`). La recuperación por SMS o llamada no se implementó.
- **Sesiones Revocables:** `V10__sesiones_usuario.sql`, `jti` por token, listado de sesiones activas, cierre remoto, `POST /auth/logout` y revocación al suspender la cuenta o restablecer la contraseña (`infra#26`, `backend#85`, `frontend#129`).
- **Autopréstamo con Autorización y Reglas de Renovación:** Migraciones `V7` y `V8`, flujo de solicitudes pendientes en quiosco lector con aprobación obligatoria en mostrador, y límite de 1 renovación dentro de la ventana de 3 días previos al vencimiento (`backend#65/#67`, `infra#22/#23`, `frontend#87/#94`).
- **Catalogación Avanzada y Almacenamiento MinIO:** Consulta ISBN multi-proveedor (Google Books, OpenLibrary, Crossref), migración `V6` (`costo_estimado` en `libros`, ubicaciones individuales por ejemplar), captura fotográfica con escáner QR/barcode y almacenamiento S3 en MinIO (`backend#68/#69`, `infra#21`, `frontend#88`).
- **Gestión de Personal y Portal Lector:** CRUD completo de bibliotecarios desde panel admin (`frontend#119`), credencial digital QR con exportación PDF, catálogo público con índices `pg_trgm` (`V2`) y recomendaciones.
- **Modo Offline (PWA + IndexedDB):** Service Worker Angular, cola local `IndexedDB` (`V4`) y sincronización idempotente por lote (`POST /sync/batch`).
- **Infraestructura Productiva y CI/CD:** `docker-compose.prod.yml` con redes segmentadas, proxy inverso Nginx HTTPS (TLS 1.2/1.3), respaldos automatizados cifrados AES-256-CBC y pipelines `ci-develop.yml` con push a GHCR `linux/amd64` y despliegue SSH en VPS (`infra#2/#3/#5/#17/#18`, `backend#62/#64`, `frontend#83/#85`).
- **Observabilidad y Operación:** Logs JSON de accesos y errores HTTP en NestJS con `X-Request-Id`, filtro de errores `5xx` sin fuga de stack, `LOG_FORMAT` y endpoint `GET /health/metrics` (`ADMIN`) con peticiones por status, latencia p50/p95 y estado de PostgreSQL (`backend#87`). Healthchecks Docker en los cinco servicios productivos.
- **Calidad y Proceso:** Suite `seguridad.e2e-spec.ts` con vectores OWASP (`backend#87`), cobertura del frontend con `@vitest/coverage-v8` publicada como artefacto de CI (`frontend#131`) y revisión obligatoria por *code owners* (PO/SM) en los tres repositorios de código.

#### Fixed (Correcciones)
- **Seguridad API por Defecto:** `JwtAuthGuard` y `RolesGuard` aplicados globalmente (`APP_GUARD`), validación de propietario `assertPropietario` (`backend#76`) y mitigación de *spoofing* de operador (`backend#22`).
- **Integridad de Circulación, Multas y Portadas:** Prevención de doble multa y condiciones de carrera (`backend#24`), descarga local de portadas ISBN en MinIO (`backend#78`), topes de configuración global `31 días / $100 MXN` (`backend#79`) y bloqueo estructurado `MFA_NOT_CONFIGURED` (`backend#66`, `frontend#86`).
- **Frontend, Sesión y Modo Offline:** Detección de sesión expirada y refuerzo de guards (`frontend#117`), restauración del modo *offline* en mostrador (`frontend#116`), liberación de cámara `MediaStream` (`frontend#89`), filtros reales en inventario (`frontend#92`), corrección `NG01352` (`frontend#47`), carga multipart a MinIO (`frontend#56`) y enrutamiento `/api` compatible con CSP (`frontend#81`).
- **Frontend (cierre de Unidad 4):** portada externa rota o de 1×1 en la vista previa del alta (`frontend#121`), topes de parámetros globales en la edición *inline* (`frontend#122`), contraste de inputs en modo noche (`frontend#123`) y tiempo de espera de Vitest con cobertura (`BUG-019`).

#### No incluido en `v1.0.0`
- `scripts/monitor-health.sh`, `scripts/deploy.sh` on-premise y servicio `systemd` (`infra#6`, abierta).
- Imagen `flyway/flyway:10.22.0` multi-arquitectura para ARM64 (PR `infra#20`, abierto; la VPS es `x86_64`).
- Recuperación de contraseña por SMS o llamada.

#### Security (Hardening)
- Cabeceras `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` y `Content-Security-Policy` en Nginx y Helmet.
- Doble capa de *rate limiting* (Nginx + `ThrottlerGuard`), Google reCAPTCHA en registro público (`backend#49`, `infra#13`), bloqueo de `/docs` en producción y acceso `/uploads/*` limitado a `GET`/`HEAD`.

---

## 3. Checklist Formal de Liberación (Release Checklist)

### Pre-Release
- [x] Todos los bugs críticos y altos cerrados; issues del corte (`backend#85/#86/#88`, `frontend#121–#123/#129/#130`, `infra#26`) integradas en `develop`. `infra#6` fuera de alcance.
- [x] `npm run lint` y `npm run build` sin errores en `bibliotk-backend` y `bibliotk-frontend` (CI de `develop` en verde).
- [x] Suites unitarias con reporte de cobertura (`npm run test:cov`) al 100% en verde (`430/430` y `657/657`).
- [x] Suites E2E e Integración (`app`, `flujos-criticos`, `mfa`, `password-reset`, `autorizacion`, `seguridad`, `sesiones`) aprobadas contra PostgreSQL 16 con `V1..V11` (`85/85`).
- [x] Evidencias regeneradas sobre `origin/develop` con `bash bibliotk-docs/Unidad4/evidencias/regenerar-evidencias.sh` y totales actualizados en los documentos 02, 03, 04, 06 y 08.
- [x] `openapi.json` sincronizado entre backend y frontend (`npm run openapi:generate` / `npm run generate:api`).
- [x] `.env.prod` en la VPS verificado (incluyendo `FRONTEND_URL` y `SMTP_*` requeridos por `V9`; corregido en `BUG-015`).

### Ejecución del Release
- [x] Respaldo de base de datos en producción: el contenedor `bibliotk-db-backup-prod` genera copias diarias cifradas; el release no agrega migraciones nuevas (`V11` ya estaba aplicada).
- [x] Actualizar `"version": "1.0.0"` y `CHANGELOG.md` en los repositorios.
- [x] Integrar `develop` → `main` vía Pull Request con CI en verde.
- [x] Crear tags anotados `v1.0.0` y publicar *GitHub Releases*.
- [x] Desplegar infraestructura y aplicaciones en la VPS: el CD de `develop` desplegó la versión (`deploy-vps.sh` vía GitHub Actions).

### Post-Release (Smoke Test)
- [x] `GET https://biblio-tk.duckdns.org/api/health` responde `200 OK` (`database: up`).
- [x] `GET https://biblio-tk.duckdns.org/docs` responde `404 Not Found`.
- [x] Catálogo público en producción (`GET /api/catalogo/libros` → `200`) y portada servida en `https://biblio-tk.duckdns.org`. Login y flujo MFA verificados en local con las capturas del manual, sin usar credenciales reales de producción.

---

## 4. Estrategia de Despliegue y Plan de Rollback

### 4.1 Estrategia de Despliegue (Atómico por Servicio)
El script [`bibliotk-infra/scripts/deploy-vps.sh`](../../bibliotk-infra/scripts/deploy-vps.sh) implementa un despliegue controlado con las siguientes garantías:
1. **Exclusión mutua (`flock`):** Adquiere bloqueo en `/tmp/bibliotk-deploy.lock` (timeout 300s) evitando despliegues paralelos corruptos.
2. **Orden seguro (`infra` → `backend` → `frontend`):** Primero valida `docker compose -f docker-compose.prod.yml config -q`, asegura PostgreSQL saludable, aplica migraciones incrementales Flyway (`flyway migrate`) y recarga Nginx previa validación (`nginx -t`).
3. **Recreo sin cascada (`--no-deps --no-build`):** Descarga la imagen de GHCR y recrea únicamente el contenedor objetivo sin reiniciar PostgreSQL ni MinIO.
4. **Verificación de salud (`wait_for_healthy`):** Monitorea el `healthcheck` Docker durante hasta `90 segundos` antes de dar por exitoso el despliegue.

### 4.2 Plan de Rollback

#### Nivel 1 — Rollback Automático de Contenedor (Integrado en `deploy-vps.sh`)
Antes de reemplazar el contenedor de `backend` o `frontend`, `deploy-vps.sh` guarda el ID exacto de la imagen previa (`prev_image_id`). Si el nuevo contenedor reporta estado `unhealthy`, `exited`, `dead` o excede el timeout de 90s:
1. Imprime las últimas 50 líneas de log del contenedor fallido a `stderr`.
2. Re-etiqueta automáticamente `prev_image_id` con el tag activo (`docker tag "$prev_image_id" "$target_image"`).
3. Levanta nuevamente la versión previa funcional (`compose up -d --no-deps --no-build "$service"`) y espera su `healthcheck`.

#### Nivel 2 — Rollback Manual a Tag / SHA Anterior
Si un defecto funcional se detecta después de pasar el `healthcheck`:
1. Editar `BACKEND_IMAGE` o `FRONTEND_IMAGE` en `.env.prod` apuntando al tag estable anterior (ej. `ghcr.io/biblio-tk/bibliotk-backend:sha-<commit-previo>`; para volver a `v1.0.0`, la `sha-` de la tabla 1.1).
2. Ejecutar `./scripts/deploy-vps.sh backend` o `frontend`.

#### Nivel 3 — Rollback de Base de Datos (Ante Migraciones SQL Fallidas)
Dado que Flyway utiliza migraciones *forward-only* (`V1`..`V11`):
1. Siempre ejecutar `./scripts/backup-db.sh` antes de aplicar una migración mayor en producción.
2. En caso de inconsistencia irreversible, detener `backend`, restaurar el último dump verificado (cifrado AES-256-CBC o `.sql.gz`) con [`scripts/restore-db.sh`](../../bibliotk-infra/scripts/restore-db.sh) y desplegar la imagen de aplicación compatible con la versión restaurada.

---

## 5. Referencias

- Documento anterior: [08 — CI/CD y Automatización de Pruebas](./08-ci-cd.md)
- Siguiente documento: [10 — Despliegue en Producción / Entorno Final](./10-despliegue-produccion.md)

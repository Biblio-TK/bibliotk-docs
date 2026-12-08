# CI/CD y Automatización de Pruebas — Biblio-TK v1.0.0

Este documento detalla los pipelines de **Integración Continua (CI)** y **Despliegue Continuo (CD)** implementados en **GitHub Actions** para los tres repositorios técnicos (`bibliotk-backend`, `bibliotk-frontend` y `bibliotk-infra`), así como las automatizaciones locales previas al commit y las evidencias de ejecución reales.

---

## 1. Arquitectura General del Pipeline Multi-Repositorio

```mermaid
flowchart LR
  DEV["Desarrollador (Husky + lint-staged + Commitlint)"] -->|PR / Push| GHA["GitHub Actions (ubuntu-latest)"]
  GHA --> VAL["Job 1: Validación (Lint, Build, Tests Unitarios, Compose, Nginx, Flyway SQL)"]
  VAL -->|Exito en develop| BLD["Job 2: Build Docker Multi-Stage (linux/amd64) + Push GHCR"]
  BLD -->|SSH + flock| VPS["VPS Produccion (./scripts/deploy-vps.sh <servicio>)"]
  VPS --> HC["Healthcheck 90s + Rollback Automatico si falla"]
```

### Controles Automatizados Locales (Pre-Commit / Pre-Push)
- **Husky 9 + `lint-staged`:** Ejecuta `eslint --fix` y `prettier --write` sobre archivos modificados antes de confirmar el commit en `bibliotk-backend` y `bibliotk-frontend`.
- **Commitlint (`@commitlint/config-conventional`):** Exige mensajes bajo la especificación **Conventional Commits** (`feat:`, `fix:`, `ci:`, `chore:`, `docs:`, `style:`, `perf:`).

---

## 2. Detalle de Pipelines en GitHub Actions

| Repositorio | Workflow | Disparadores (`on`) | Job 1 — Validación Continua | Job 2 — Build & CD (`develop` / manual) |
| :--- | :--- | :--- | :--- | :--- |
| **`bibliotk-backend`** | `.github/workflows/ci-develop.yml` (`CI Develop`) | `push` (`main`, `develop`), `pull_request` (`main`, `develop`), `workflow_dispatch` | `validate-nestjs`: Node 22, `npm ci`, `npm run lint`, `npm run build`, `npm run test` (46 suites / 345 tests). | `build-and-deploy`: Docker Buildx (`target: production`, `linux/amd64`), push a `ghcr.io/biblio-tk/bibliotk-backend:develop` y `sha-<commit>`, SSH a VPS (`./scripts/deploy-vps.sh backend`) con `concurrency: deploy-backend-develop`. |
| **`bibliotk-frontend`** | `.github/workflows/ci-develop.yml` (`CI Angular`) | `push` (`develop`, `main`), `pull_request` (`develop`, `main`), `workflow_dispatch` | `validate-angular`: Node 22, `npm ci`, `npm run lint`, `npm run build -- --configuration production`, `npx ng test --watch=false --browsers=ChromeHeadless` (58+ suites / 441+ tests). | `build-and-deploy`: Docker Buildx (`target: runtime`, `linux/amd64`), push a `ghcr.io/biblio-tk/bibliotk-frontend:develop` y `sha-<commit>`, SSH a VPS (`./scripts/deploy-vps.sh frontend`) con `concurrency: deploy-frontend-develop`. |
| **`bibliotk-infra`** | `.github/workflows/ci-develop.yml` (`CI - Validate Infrastructure & SQL Migrations`) | `push` (`develop`, `main`), `pull_request` (`develop`, `main`), `workflow_dispatch` | `validate-infra`: `docker compose --profile full config -q`, `docker compose -f docker-compose.prod.yml config -q`, `bash -n scripts/*.sh`, `nginx -t` (dev y prod sobre `nginx:alpine`), inicio real de `postgres:16-alpine` y ejecución real de `flyway migrate` (`V1..V9` + seeds), y `down -v`. | `deploy-infra`: SSH a VPS ejecutando `./scripts/deploy-vps.sh infra` (`git pull`, validación Compose, Flyway `V1..V9` sobre BD prod y `nginx -t && nginx -s reload`). |

> [!NOTE]
> Como extensión planificada del pipeline (sin alterar la estabilidad de los workflows actuales durante el cierre documental), se contempla incorporar la subida de artefactos de cobertura (`npm run test:cov` en backend y frontend) y la ejecución automática de `npm run test:e2e` contra un servicio PostgreSQL efímero en `validate-nestjs`.

---

## 3. Secretos y Seguridad del Pipeline

- **Registro de contenedores:** Autenticación con `GITHUB_TOKEN` efímero y permisos mínimos (`contents: read`, `packages: write`).
- **Despliegue remoto SSH:** Credenciales aisladas en *GitHub Repository Secrets* (`VPS_HOST`, `VPS_USER`, `VPS_PORT`, `VPS_SSH_KEY`, `VPS_DEPLOY_PATH`). La llave privada temporal se crea con permisos `600` y se destruye automáticamente mediante `trap 'rm -f ~/.ssh/id_deploy' EXIT`.
- **Concurrencia controlada:** Cada servicio define su propio grupo `concurrency` con `cancel-in-progress: false` para evitar colisiones de despliegue simultáneo, reforzado en servidor con `flock` (`/tmp/bibliotk-deploy.lock`).

---

## 4. Evidencias Reales de Corridas de CI/CD (GitHub Actions)

Muestra verificada del historial real consultado el **8 de diciembre de 2026** (archivo completo en [`evidencias/github-ci-runs.txt`](./evidencias/github-ci-runs.txt)):

| Repositorio | Run ID | Rama / Evento | Fecha (UTC) | Resultado | Observación |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **`bibliotk-backend`** | [`48000068393`](https://github.com/Biblio-TK/bibliotk-backend/actions/runs/48000068393) | `develop` (`push`) | `2026-12-08 06:10` | ✅ `success` | Validó PR #84 (`fix/security-default-auth-rbac`), publicó imagen GHCR y desplegó en VPS. |
| **`bibliotk-backend`** | [`47998270262`](https://github.com/Biblio-TK/bibliotk-backend/actions/runs/47998270262) | `develop` (`push`) | `2026-12-08 05:57` | ✅ `success` | Validó PR #83 (recuperación de contraseña SMTP), publicó GHCR y desplegó en VPS. |
| **`bibliotk-backend`** | [`47998063473`](https://github.com/Biblio-TK/bibliotk-backend/actions/runs/47998063473) | `feat/auth-password-reset` (`PR`) | `2026-12-08 05:55` | ✅ `success` | Lint, build y 46 suites unitarias aprobadas en PR #83. |
| **`bibliotk-frontend`** | [`48049180196`](https://github.com/Biblio-TK/bibliotk-frontend/actions/runs/48049180196) | `develop` (`push`) | `2026-12-08 11:22` | ✅ `success` | Validó PR #128 (sesión expirada y guards), compiló PWA, publicó GHCR y desplegó en VPS. |
| **`bibliotk-frontend`** | [`48045793829`](https://github.com/Biblio-TK/bibliotk-frontend/actions/runs/48045793829) | `develop` (`push`) | `2026-12-08 11:02` | ✅ `success` | Validó PR #127 (modo offline mostrador), publicó GHCR y desplegó en VPS. |
| **`bibliotk-frontend`** | [`48010628243`](https://github.com/Biblio-TK/bibliotk-frontend/actions/runs/48010628243) | `develop` (`push`) | `2026-12-08 07:26` | ✅ `success` | Validó PR #126 (pantallas de recuperación de contraseña), publicó GHCR y desplegó en VPS. |
| **`bibliotk-infra`** | [`47992334160`](https://github.com/Biblio-TK/bibliotk-infra/actions/runs/47992334160) | `feat/infra-password-reset-mailpit` (`PR`) | `2026-12-08 05:11` | ✅ `success` | Validó Compose, Nginx y migración real Flyway `V1..V9` con PostgreSQL 16. |
| **`bibliotk-infra`** | [`47992505642`](https://github.com/Biblio-TK/bibliotk-infra/actions/runs/47992505642) | `develop` (`push`) | `2026-12-08 05:12` | ❌ `failure` | `validate-infra` pasó; `deploy-infra` detectó falta de `FRONTEND_URL` y `SMTP_HOST` en `.env.prod` del VPS (`BUG-015`). |
| **`bibliotk-infra`** | [`47758245597`](https://github.com/Biblio-TK/bibliotk-infra/actions/runs/47758245597) | `develop` (`push`) | `2026-12-07 05:42` | ✅ `success` | Despliegue exitoso previo en VPS con migración `V8`. |

- **Archivo completo de corridas:** [`evidencias/github-ci-runs.txt`](./evidencias/github-ci-runs.txt)
- `[PENDIENTE EVIDENCIA]`: Capturas visuales de la pestaña **GitHub Actions** y de los paquetes publicados en **GHCR (`ghcr.io/biblio-tk/...`)** (`evidencias/captura-ci-actions.png`).

---

## 5. Referencias

- Documento anterior: [07 — Registro y Gestión de Defectos](./07-registro-defectos.md)
- Siguiente documento: [09 — Proceso de Liberación (Release)](./09-proceso-release.md)

# Guía de Capturas y Evidencias Pendientes — Unidad 3

Este checklist reúne **únicamente las evidencias que requieren ejecución futura o captura visual en navegador/GitHub** para completar el 100% del soporte visual en `bibliotk-docs/Unidad3/`. Todas las evidencias técnicas de consola ya recolectadas hoy (`backend-unit-coverage.txt`, `frontend-unit-tests.txt`, `github-ci-runs.txt`, `github-issues-bugs.txt`, `produccion-https-check.txt`) ya se encuentran en esta carpeta.

---

## 1. Evidencias de Comandos / Ejecución Técnica Pendientes

| # | Archivo Destino en `evidencias/` | Cómo Generarlo | Documento que lo Referencia |
| :-: | :--- | :--- | :--- |
| 1 | `frontend-unit-coverage.txt` | Tras instalar `@vitest/coverage-v8` y actualizar `bibliotk-frontend` a `origin/develop`, ejecutar `npm run test:cov` y guardar la tabla de porcentajes. | [02 — Pruebas Unitarias](./../02-pruebas-unitarias.md) |
| 2 | `backend-e2e-integracion.txt` | Levantar PostgreSQL 16 temporal, aplicar Flyway `V1..V9` y ejecutar `npm run test:e2e` en `bibliotk-backend` guardando la salida de las suites (`app`, `flujos-criticos`, `mfa`, `password-reset`, `autorizacion`). | [03 — Integración](./../03-pruebas-integracion.md), [04 — Funcionales/E2E](./../04-pruebas-funcionales-e2e.md) |
| 3 | `backend-seguridad-e2e.txt` | Ejecutar `test/seguridad.e2e-spec.ts` una vez implementada junto con el resto de E2E. | [05 — Pruebas de Seguridad](./../05-pruebas-seguridad.md) |
| 4 | `produccion-monitoreo-metrics.txt` | Tras actualizar `FRONTEND_URL` y `SMTP_*` en `.env.prod` del VPS, aplicar `V9` e implementar `/health/metrics` + `monitor-health.sh`: guardar salida de `GET /api/health/metrics` (con token `ADMIN`), muestra de logs JSON y `docker compose ps`. | [10 — Producción](./../10-despliegue-produccion.md), [11 — Monitoreo y Logging](./../11-monitoreo-logging.md) |

---

## 2. Capturas Visuales Recomendadas (Guardar en `Unidad3/evidencias/capturas/`)

| # | Archivo Sugerido | Qué Capturar | Documento donde Insertar |
| :-: | :--- | :--- | :--- |
| 1 | `capturas/coverage-backend-html.png` | Reporte HTML `bibliotk-backend/coverage/lcov-report/index.html` abierto en navegador. | [02 — Pruebas Unitarias](./../02-pruebas-unitarias.md) |
| 2 | `capturas/coverage-frontend-html.png` | Reporte HTML `bibliotk-frontend/coverage/index.html` abierto en navegador. | [02 — Pruebas Unitarias](./../02-pruebas-unitarias.md) |
| 3 | `capturas/github-issues-tablero.png` | Pestaña *Issues* / *Projects* de GitHub mostrando issues cerradas y abiertas (`#121–#123`, `infra#6`). | [07 — Registro de Defectos](./../07-registro-defectos.md) |
| 4 | `capturas/ci-actions-ghcr.png` | Pestaña *Actions* en verde y paquetes publicados en GHCR (`ghcr.io/biblio-tk/...`). | [08 — CI/CD](./../08-ci-cd.md) |
| 5 | `capturas/github-release-v1.png` | Página de *GitHub Release `v1.0.0`* una vez etiquetado y publicado. | [09 — Proceso de Release](./../09-proceso-release.md) |
| 6 | `capturas/produccion-https-candado.png` | Navegador en `https://biblio-tk.duckdns.org` mostrando certificado SSL válido y detalle TLS. | [10 — Despliegue en Producción](./../10-despliegue-produccion.md) |
| 7 | `capturas/ui-auditoria-logs.png` | Panel de Bitácora de Auditoría (`auditoria-logs`) en el dashboard `ADMIN`. | [11 — Monitoreo y Logging](./../11-monitoreo-logging.md) |
| 8 | `capturas/ui-catalogo-publico.png` | Catálogo público (`/catalogo`) y vista de detalle de un libro (`/catalogo/:id`). | [12 — Manual de Usuario](./../12-manual-usuario.md) |
| 9 | `capturas/ui-login-mfa.png` | Pantalla `/login` y diálogo/paso de verificación MFA/TOTP. | [12 — Manual de Usuario](./../12-manual-usuario.md) |
| 10 | `capturas/ui-recuperar-password.png` | Pantallas `/recuperar-password` y `/restablecer-password` (y correo recibido). | [12 — Manual de Usuario](./../12-manual-usuario.md) |
| 11 | `capturas/ui-lector-credencial-autoprestamo.png` | Panel del Lector, Credencial Digital QR y Quiosco de Autopréstamo. | [12 — Manual de Usuario](./../12-manual-usuario.md) |
| 12 | `capturas/ui-bibliotecario-mostrador-offline.png` | Mostrador, Alta de Material por ISBN y Panel de Sincronización Offline. | [12 — Manual de Usuario](./../12-manual-usuario.md) |
| 13 | `capturas/ui-admin-panel.png` | Gestión de Personal (estado MFA) y Configuración Global de Tarifas. | [12 — Manual de Usuario](./../12-manual-usuario.md) |

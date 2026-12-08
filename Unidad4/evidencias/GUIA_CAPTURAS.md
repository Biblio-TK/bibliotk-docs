# Guía de Capturas y Evidencias Pendientes — Unidad 4

Este checklist reúne **las evidencias que faltan** para completar el soporte visual de `bibliotk-docs/Unidad4/`.

Las evidencias de consola (`backend-unit-coverage.txt`, `backend-e2e-integracion.txt`, `backend-seguridad-e2e.txt`, `frontend-unit-tests.txt`, `frontend-unit-coverage.txt`, `github-ci-runs.txt`, `github-issues-bugs.txt`) se generan todas sobre `origin/develop` con un solo comando, desde la carpeta que contiene los cuatro repos:

```bash
bash bibliotk-docs/Unidad4/evidencias/regenerar-evidencias.sh
```

El script deja cada repo en `origin/develop` mientras corre y al final lo regresa a su rama. Requisitos y detalles en su encabezado. Tras correrlo, actualizar los totales citados en los documentos 02, 03, 04 y 08.

---

## 1. Evidencias de Comandos Pendientes

| # | Archivo Destino en `evidencias/` | Cómo Generarlo | Documento que lo Referencia |
| :-: | :--- | :--- | :--- |
| 1 | `produccion-monitoreo-metrics.txt` | Una vez desplegada en la VPS la versión con `bibliotk-backend#87`: guardar la salida de `GET https://biblio-tk.duckdns.org/api/health/metrics` con token `ADMIN`, una muestra de `docker compose -f docker-compose.prod.yml logs --no-log-prefix --tail=20 backend` y `docker compose ps`. | [10 — Producción](./../10-despliegue-produccion.md), [11 — Monitoreo y Logging](./../11-monitoreo-logging.md) |
| 2 | Salida de `scripts/monitor-health.sh` | Al cerrar `bibliotk-infra#6`. | [11 — Monitoreo y Logging](./../11-monitoreo-logging.md) |

---

## 2. Capturas Visuales Recomendadas (Guardar en `Unidad4/evidencias/capturas/`)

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

# Guía de Evidencias y Capturas — Unidad 4

Esta guía explica **cómo se generó cada evidencia** de `bibliotk-docs/Unidad4/` y cómo volver a generarla. Al cierre de `v1.0.0` (8 de diciembre de 2026) no queda ninguna evidencia pendiente.

---

## 1. Evidencias de Consola

Se generan todas sobre `origin/develop` con un solo comando, desde la carpeta que contiene los cuatro repos:

```bash
bash bibliotk-docs/Unidad4/evidencias/regenerar-evidencias.sh
```

El script deja cada repo en `origin/develop` mientras corre y al final lo regresa a su rama. Requisitos y detalles en su encabezado. Tras correrlo, actualizar los totales citados en los documentos 02, 03, 04, 06, 08 y el `README.md`.

| Archivo | Contenido | Cómo se obtiene |
| :--- | :--- | :--- |
| `backend-unit-coverage.txt` | 52 suites / 430 pruebas y cobertura por archivo | `npm run test:cov` en `bibliotk-backend` |
| `backend-e2e-integracion.txt` | 7 suites / 85 pruebas E2E contra PostgreSQL `V1..V11` | `npm run test:e2e -- --runInBand --json`, formateado por prueba |
| `backend-seguridad-e2e.txt` | 23 pruebas de `seguridad.e2e-spec.ts` | Igual, solo esa suite |
| `frontend-unit-tests.txt`, `frontend-unit-coverage.txt` | 70 archivos / 657 pruebas y cobertura v8 | Paso *Run unit tests with coverage* de la CI de `develop` |
| `github-ci-runs.txt`, `github-issues-bugs.txt` | Corridas de Actions e issues | `gh run list` / `gh issue list` |
| `produccion-https-check.txt` | TLS, cabeceras, `/api/health` y `/docs` en producción | `curl` y `openssl s_client` contra `https://biblio-tk.duckdns.org` |
| `produccion-monitoreo-metrics.txt` | `/api/health` y `/api/health/metrics` en producción; métricas `ADMIN`, `403` de `LECTOR` y logs JSON en local | `curl` contra producción y contra el backend local en el mismo commit |

---

## 2. Capturas (`capturas/`)

Se generan con dos scripts de Playwright que usan el navegador instalado (Edge por defecto). `playwright-core` se instala fuera del repo:

```bash
npm i --prefix "$TMP/pw" playwright-core
export PW="$TMP/pw/node_modules/playwright-core"

# Páginas públicas: GitHub y producción
node bibliotk-docs/Unidad4/evidencias/capturas-publicas.mjs

# Interfaz local y reportes de cobertura (requisitos en el encabezado del script)
node bibliotk-docs/Unidad4/evidencias/capturas-ui.mjs
```

| # | Archivo | Qué muestra | Script | Documento |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `coverage-backend-html.png` | Reporte HTML de cobertura del backend | `capturas-ui.mjs coverage` | [02](../02-pruebas-unitarias.md) |
| 2 | `coverage-frontend-html.png` | Reporte HTML de cobertura del frontend | `capturas-ui.mjs coverage` | [02](../02-pruebas-unitarias.md) |
| 3 | `github-issues-tablero.png` | Bugs cerrados del frontend, issues cerradas del backend e issues de infra | `capturas-publicas.mjs` | [07](../07-registro-defectos.md) |
| 4 | `ci-actions-ghcr.png` | Pestaña *Actions* de los tres repos y paquetes GHCR de la organización | `capturas-publicas.mjs` | [08](../08-ci-cd.md) |
| 5 | `produccion-https-candado.png` | Detalle del certificado TLS (cadena verificada) y la portada en producción | `capturas-publicas.mjs` | [10](../10-despliegue-produccion.md) |
| 5b | `github-release-v1.png` | GitHub Releases `v1.0.0` de los tres repos | `capturas-publicas.mjs` | [09](../09-proceso-release.md) |
| 6 | `ui-auditoria-logs.png` | Bitácora de auditoría en `/admin` | `capturas-ui.mjs admin` | [11](../11-monitoreo-logging.md) |
| 7 | `ui-catalogo-publico.png` | `/catalogo` y ficha de un libro | `capturas-ui.mjs catalogo` | [12](../12-manual-usuario.md) |
| 8 | `ui-login-mfa.png` | `/login` y paso de verificación MFA | `capturas-ui.mjs login` | [12](../12-manual-usuario.md) |
| 9 | `ui-recuperar-password.png` | Solicitud, correo en Mailpit y `/restablecer-password` | `capturas-ui.mjs recuperar` | [03](../03-pruebas-integracion.md), [12](../12-manual-usuario.md) |
| 10 | `ui-lector-credencial-autoprestamo.png` | Panel del lector, credencial QR y autopréstamo | `capturas-ui.mjs lector` | [12](../12-manual-usuario.md) |
| 11 | `ui-bibliotecario-mostrador-offline.png` | Mostrador, alta de material y panel offline | `capturas-ui.mjs bibliotecario` | [12](../12-manual-usuario.md) |
| 12 | `ui-admin-panel.png` | Panel `ADMIN`: personal, parámetros globales, MFA, pregunta secreta y sesiones | `capturas-ui.mjs admin` | [12](../12-manual-usuario.md) |

> [!NOTE]
> Las capturas de la interfaz se toman en el entorno local con el **seed de desarrollo**, no en producción: así no se usan ni exponen credenciales reales. El entorno local usa las mismas imágenes de código y las migraciones `V1..V11` que producción. Producción se respalda con las capturas 3–5b y los archivos `produccion-*.txt`.

---

## 3. Lo que no se incluye

- **`docker compose ps` y logs en la VPS:** requieren acceso SSH. En su lugar, los logs del job `deploy-infra` (Flyway `9 → v11`) y el encabezado `X-Request-Id` en las respuestas de producción confirman la versión desplegada.
- **Salida de `scripts/monitor-health.sh`:** el script no existe en `v1.0.0` (fuera de alcance, `bibliotk-infra#6`).

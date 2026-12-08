# Unidad 4 — Pruebas, Seguridad, CI/CD, Liberación, Operación y Manual de Usuario

Esta sección concentra los entregables técnicos y operativos correspondientes a la **Unidad 4** de **Biblio-TK** (`v1.0.0`), cubriendo de forma estructurada los **12 rubros de calidad, despliegue y documentación final** sobre los repositorios `bibliotk-backend`, `bibliotk-frontend` y `bibliotk-infra`.

---

## 📑 Índice de Entregables (12 Rubros)

| # | Rubro | Documento | Estado de Evidencias |
| :-: | :--- | :--- | :--- |
| 1 | **Plan de Pruebas** | [01 — Plan de Pruebas](./01-plan-de-pruebas.md) | Completo (objetivos, alcance, tipos, criterios, herramientas y responsables) |
| 2 | **Pruebas Unitarias** | [02 — Pruebas Unitarias](./02-pruebas-unitarias.md) | Backend `52 suites / 430 tests` (`65.17% Stmts`) + Frontend `70 archivos / 657 tests` (`76.33% Stmts`) sobre `origin/develop` + reportes HTML |
| 3 | **Pruebas de Integración** | [03 — Pruebas de Integración](./03-pruebas-integracion.md) | Arquitectura Frontend–Nginx–Backend–PostgreSQL (`V1..V11`)–MinIO–SMTP documentada; 7 suites E2E contra PostgreSQL real `85/85` + flujo con Mailpit capturado |
| 4 | **Pruebas Funcionales / E2E** | [04 — Pruebas Funcionales / E2E](./04-pruebas-funcionales-e2e.md) | 7 suites ejecutadas (`app`, `flujos-criticos`, `mfa`, `password-reset`, `autorizacion`, `seguridad`, `sesiones`), `85/85` en verde + capturas de 7 flujos |
| 5 | **Pruebas de Seguridad** | [05 — Pruebas de Seguridad](./05-pruebas-seguridad.md) | Headers/TLS verificados en producción + matriz OWASP (`SEC-01`–`SEC-11`) + `seguridad.e2e-spec.ts` ejecutada (`23/23`) |
| 6 | **Documentación de Casos de Prueba** | [06 — Casos de Prueba](./06-casos-de-prueba.md) | Matriz estructurada de 31 casos, todos aprobados (`ID`, descripción, precondiciones, pasos, esperado, obtenido, estado) |
| 7 | **Registro y Gestión de Defectos** | [07 — Registro de Defectos](./07-registro-defectos.md) | Bugs reales cerrados (`55` issues `bug`/`security` + `BUG-019`), `0` abiertos, tablero de GitHub capturado |
| 8 | **CI/CD y Automatización** | [08 — CI/CD y Automatización](./08-ci-cd.md) | Pipelines de los 3 repos documentados + IDs/URLs reales de GitHub Actions + captura de Actions y GHCR |
| 9 | **Proceso de Liberación (Release)** | [09 — Proceso de Liberación](./09-proceso-release.md) | Release `v1.0.0` publicado (tags, GitHub Releases y `CHANGELOG.md` en los 3 repos), checklist y rollback en 3 niveles |
| 10 | **Despliegue en Producción** | [10 — Despliegue en Producción](./10-despliegue-produccion.md) | Verificado en vivo en [`https://biblio-tk.duckdns.org`](https://biblio-tk.duckdns.org) (TLS Let's Encrypt, 301, `/api/health`, `/docs` 404, Flyway `V11` aplicado por CD) |
| 11 | **Monitoreo y Logging** | [11 — Monitoreo y Logging](./11-monitoreo-logging.md) | `/health`, rotación Docker, `logs_sistema`, logs JSON por petición y `/health/metrics` (`ADMIN`) desplegados; `monitor-health.sh` fuera de alcance de `v1.0.0` (`infra#6`) |
| 12 | **Manual de Usuario** | [12 — Manual de Usuario](./12-manual-usuario.md) | Manual completo por rol, credenciales de prueba, flujos paso a paso y capturas de cada portal |

---

## 📂 Carpeta de Evidencias (`./evidencias/`)

Todas las evidencias de consola se regeneran sobre `origin/develop` con [`regenerar-evidencias.sh`](./evidencias/regenerar-evidencias.sh) (ver [GUIA_CAPTURAS.md](./evidencias/GUIA_CAPTURAS.md)).

- [backend-unit-coverage.txt](./evidencias/backend-unit-coverage.txt) — `npm run test:cov` en `bibliotk-backend` (`52/52` suites, `430/430` tests).
- [backend-e2e-integracion.txt](./evidencias/backend-e2e-integracion.txt) — Las 7 suites E2E contra PostgreSQL (`85/85` tests), listadas por prueba.
- [backend-seguridad-e2e.txt](./evidencias/backend-seguridad-e2e.txt) — Suite `seguridad.e2e-spec.ts` (`23/23` tests).
- [frontend-unit-tests.txt](./evidencias/frontend-unit-tests.txt) y [frontend-unit-coverage.txt](./evidencias/frontend-unit-coverage.txt) — `npm run test:cov` en la CI de `develop` (`70/70` archivos, `657/657` tests, `76.33%` statements).
- [produccion-https-check.txt](./evidencias/produccion-https-check.txt) — Verificación real HTTPS/TLS, cabeceras de seguridad, `/api/health` (`200`) y `/docs` (`404`) en `https://biblio-tk.duckdns.org`.
- [github-ci-runs.txt](./evidencias/github-ci-runs.txt) — Últimas 10 corridas de GitHub Actions por repositorio.
- [github-issues-bugs.txt](./evidencias/github-issues-bugs.txt) — Issues abiertas y bugs/security cerradas en los 4 repositorios.
- [produccion-monitoreo-metrics.txt](./evidencias/produccion-monitoreo-metrics.txt) — `/api/health` y `/api/health/metrics` en producción, métricas `ADMIN` y logs JSON en local sobre el mismo commit.
- [`capturas/`](./evidencias/capturas/) — 13 capturas: cobertura HTML, Actions/GHCR, tablero de issues, producción con TLS, GitHub Releases `v1.0.0` y los portales de cada rol.
- [GUIA_CAPTURAS.md](./evidencias/GUIA_CAPTURAS.md) — Cómo se generó cada evidencia y cómo regenerarla.

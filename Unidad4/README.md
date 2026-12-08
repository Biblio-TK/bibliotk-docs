# Unidad 4 — Pruebas, Seguridad, CI/CD, Liberación, Operación y Manual de Usuario

Esta sección concentra los entregables técnicos y operativos correspondientes a la **Unidad 4** de **Biblio-TK** (`v1.0.0`), cubriendo de forma estructurada los **12 rubros de calidad, despliegue y documentación final** sobre los repositorios `bibliotk-backend`, `bibliotk-frontend` y `bibliotk-infra`.

---

## 📑 Índice de Entregables (12 Rubros)

| # | Rubro | Documento | Estado de Evidencias |
| :-: | :--- | :--- | :--- |
| 1 | **Plan de Pruebas** | [01 — Plan de Pruebas](./01-plan-de-pruebas.md) | Completo (objetivos, alcance, tipos, criterios, herramientas y responsables) |
| 2 | **Pruebas Unitarias** | [02 — Pruebas Unitarias](./02-pruebas-unitarias.md) | Backend `49 suites / 362 tests` (`64.09% Stmts`) + Frontend `68 archivos / 627 tests` (`76.10% Stmts`) sobre `origin/develop` |
| 3 | **Pruebas de Integración** | [03 — Pruebas de Integración](./03-pruebas-integracion.md) | Arquitectura Frontend–Nginx–Backend–PostgreSQL (`V1..V9`)–MinIO–SMTP documentada; 6 suites E2E contra PostgreSQL real `71/71` |
| 4 | **Pruebas Funcionales / E2E** | [04 — Pruebas Funcionales / E2E](./04-pruebas-funcionales-e2e.md) | 6 suites ejecutadas (`app`, `flujos-criticos`, `mfa`, `password-reset`, `autorizacion`, `seguridad`), `71/71` en verde |
| 5 | **Pruebas de Seguridad** | [05 — Pruebas de Seguridad](./05-pruebas-seguridad.md) | Headers/TLS verificados en producción + matriz OWASP + `seguridad.e2e-spec.ts` ejecutada (`23/23`) |
| 6 | **Documentación de Casos de Prueba** | [06 — Casos de Prueba](./06-casos-de-prueba.md) | Matriz estructurada de 24+ casos (`ID`, descripción, precondiciones, pasos, esperado, obtenido, estado) |
| 7 | **Registro y Gestión de Defectos** | [07 — Registro de Defectos](./07-registro-defectos.md) | Bugs reales cerrados (`49` issues `bug`/`security`) y abiertos (`frontend#121–#123` y `BUG-019`) desde GitHub |
| 8 | **CI/CD y Automatización** | [08 — CI/CD y Automatización](./08-ci-cd.md) | Pipelines de los 3 repos documentados + IDs/URLs reales de GitHub Actions |
| 9 | **Proceso de Liberación (Release)** | [09 — Proceso de Liberación](./09-proceso-release.md) | Política SemVer `v1.0.0`, CHANGELOG consolidado, checklist, estrategia de despliegue y rollback en 3 niveles |
| 10 | **Despliegue en Producción** | [10 — Despliegue en Producción](./10-despliegue-produccion.md) | Verificado en vivo en [`https://biblio-tk.duckdns.org`](https://biblio-tk.duckdns.org) (TLS Let's Encrypt, 301, `/api/health`, `/docs` 404) |
| 11 | **Monitoreo y Logging** | [11 — Monitoreo y Logging](./11-monitoreo-logging.md) | `/health`, rotación Docker, `logs_sistema`, logs JSON por petición y `/health/metrics` (`ADMIN`) activos; `monitor-health.sh` en curso (`infra#6`) |
| 12 | **Manual de Usuario** | [12 — Manual de Usuario](./12-manual-usuario.md) | Manual completo por rol, credenciales de prueba y flujos paso a paso |

---

## 📂 Carpeta de Evidencias (`./evidencias/`)

Todas las evidencias de consola se regeneran sobre `origin/develop` con [`regenerar-evidencias.sh`](./evidencias/regenerar-evidencias.sh) (ver [GUIA_CAPTURAS.md](./evidencias/GUIA_CAPTURAS.md)).

- [backend-unit-coverage.txt](./evidencias/backend-unit-coverage.txt) — `npm run test:cov` en `bibliotk-backend` (`49/49` suites, `362/362` tests).
- [backend-e2e-integracion.txt](./evidencias/backend-e2e-integracion.txt) — Las 6 suites E2E contra PostgreSQL (`71/71` tests), listadas por prueba.
- [backend-seguridad-e2e.txt](./evidencias/backend-seguridad-e2e.txt) — Suite `seguridad.e2e-spec.ts` (`23/23` tests).
- [frontend-unit-tests.txt](./evidencias/frontend-unit-tests.txt) y [frontend-unit-coverage.txt](./evidencias/frontend-unit-coverage.txt) — `npm run test:cov` en la CI de `develop` (`68/68` archivos, `627/627` tests, `76.10%` statements).
- [produccion-https-check.txt](./evidencias/produccion-https-check.txt) — Verificación real HTTPS/TLS, cabeceras de seguridad, `/api/health` (`200`) y `/docs` (`404`) en `https://biblio-tk.duckdns.org`.
- [github-ci-runs.txt](./evidencias/github-ci-runs.txt) — Últimas 10 corridas de GitHub Actions por repositorio.
- [github-issues-bugs.txt](./evidencias/github-issues-bugs.txt) — Issues abiertas y bugs/security cerradas en los 4 repositorios.
- [GUIA_CAPTURAS.md](./evidencias/GUIA_CAPTURAS.md) — Checklist exacto de evidencias pendientes y capturas visuales opcionales.

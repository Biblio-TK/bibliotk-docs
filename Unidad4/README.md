# Unidad 4 — Pruebas, Seguridad, CI/CD, Liberación, Operación y Manual de Usuario

Esta sección concentra los entregables técnicos y operativos correspondientes a la **Unidad 4** de **Biblio-TK** (`v1.0.0`), cubriendo de forma estructurada los **12 rubros de calidad, despliegue y documentación final** sobre los repositorios `bibliotk-backend`, `bibliotk-frontend` y `bibliotk-infra`.

---

## 📑 Índice de Entregables (12 Rubros)

| # | Rubro | Documento | Estado de Evidencias |
| :-: | :--- | :--- | :--- |
| 1 | **Plan de Pruebas** | [01 — Plan de Pruebas](./01-plan-de-pruebas.md) | Completo (objetivos, alcance, tipos, criterios, herramientas y responsables) |
| 2 | **Pruebas Unitarias** | [02 — Pruebas Unitarias](./02-pruebas-unitarias.md) | Backend `46 suites / 345 tests` (`63.85% Stmts`) + Frontend `58 files / 441 tests` reales; coverage `%` Vitest pendiente |
| 3 | **Pruebas de Integración** | [03 — Pruebas de Integración](./03-pruebas-integracion.md) | Arquitectura Frontend–Nginx–Backend–PostgreSQL (`V1..V9`)–MinIO–SMTP documentada; corrida E2E local pendiente |
| 4 | **Pruebas Funcionales / E2E** | [04 — Pruebas Funcionales / E2E](./04-pruebas-funcionales-e2e.md) | 5 suites implementadas (`app`, `flujos-criticos`, `mfa`, `password-reset`, `autorizacion`) + diseño `seguridad` |
| 5 | **Pruebas de Seguridad** | [05 — Pruebas de Seguridad](./05-pruebas-seguridad.md) | Headers/TLS verificados en producción + matriz OWASP + diseño `seguridad.e2e-spec.ts` |
| 6 | **Documentación de Casos de Prueba** | [06 — Casos de Prueba](./06-casos-de-prueba.md) | Matriz estructurada de 24+ casos (`ID`, descripción, precondiciones, pasos, esperado, obtenido, estado) |
| 7 | **Registro y Gestión de Defectos** | [07 — Registro de Defectos](./07-registro-defectos.md) | Bugs reales cerrados (`47` issues `bug`/`security`) y abiertos (`#121–#123`, incidencia CD `#47992505642`) desde GitHub |
| 8 | **CI/CD y Automatización** | [08 — CI/CD y Automatización](./08-ci-cd.md) | Pipelines de los 3 repos documentados + IDs/URLs reales de GitHub Actions |
| 9 | **Proceso de Liberación (Release)** | [09 — Proceso de Liberación](./09-proceso-release.md) | Política SemVer `v1.0.0`, CHANGELOG consolidado, checklist, estrategia de despliegue y rollback en 3 niveles |
| 10 | **Despliegue en Producción** | [10 — Despliegue en Producción](./10-despliegue-produccion.md) | Verificado en vivo en [`https://biblio-tk.duckdns.org`](https://biblio-tk.duckdns.org) (TLS Let's Encrypt, 301, `/api/health`, `/docs` 404) |
| 11 | **Monitoreo y Logging** | [11 — Monitoreo y Logging](./11-monitoreo-logging.md) | `/health`, rotación Docker y `logs_sistema` activos + diseño `/health/metrics`, logs JSON y `monitor-health.sh` |
| 12 | **Manual de Usuario** | [12 — Manual de Usuario](./12-manual-usuario.md) | Manual completo por rol, credenciales de prueba y flujos paso a paso |

---

## 📂 Carpeta de Evidencias (`./evidencias/`)

- [backend-unit-coverage.txt](./evidencias/backend-unit-coverage.txt) — Salida real de `npm run test:cov` en `bibliotk-backend` (`46/46` suites, `345/345` tests).
- [frontend-unit-tests.txt](./evidencias/frontend-unit-tests.txt) — Salida real de `npx ng test --watch=false` en `bibliotk-frontend` (`58/58` archivos, `441/441` tests).
- [produccion-https-check.txt](./evidencias/produccion-https-check.txt) — Verificación real HTTPS/TLS, cabeceras de seguridad, `/api/health` (`200`) y `/docs` (`404`) en `https://biblio-tk.duckdns.org`.
- [github-ci-runs.txt](./evidencias/github-ci-runs.txt) — Historial real de ejecuciones de GitHub Actions en los 3 repositorios.
- [github-issues-bugs.txt](./evidencias/github-issues-bugs.txt) — Listado real de issues abiertas/cerradas y PRs `fix`/`security` de GitHub.
- [GUIA_CAPTURAS.md](./evidencias/GUIA_CAPTURAS.md) — Checklist exacto de evidencias pendientes y capturas visuales opcionales.

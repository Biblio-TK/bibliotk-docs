# Plan de Pruebas — Sistema Integral de Gestión Bibliotecaria (Biblio-TK v1.0.0)

**Institución:** Universidad Tecnológica de Torreón (UTT)  
**Materia:** Desarrollo Web Integral  
**Profesor:** Jesús Del Toro Robledo  
**Proyecto:** Biblio-TK — Plataforma Web Progresiva (PWA) *Offline-First*  
**Versión de Referencia:** `v1.0.0` (despliegue productivo en `https://biblio-tk.duckdns.org`)  
**Fecha de Emisión:** 8 de diciembre de 2026

---

## 1. Propósito y Objetivos

El presente **Plan de Pruebas** define la estrategia, alcance, tipos de pruebas, criterios de aceptación, entornos, herramientas y responsables para validar la calidad funcional, integridad de datos, seguridad, resiliencia *offline* y operatividad en producción de **Biblio-TK** antes y durante la liberación de la versión `v1.0.0`.

### 1.1 Objetivos Generales
- Asegurar que todos los requerimientos funcionales (`RF-01` a `RF-23`) y no funcionales (`RNF-01` a `RNF-10`) documentados en la [Unidad 1](../Unidad1.md) operen de forma íntegra y determinista entre **Frontend (Angular 21 PWA)**, **Backend (NestJS)**, **Base de Datos (PostgreSQL 16 + Flyway)**, **Almacenamiento S3 (MinIO)** y **Reverse Proxy (Nginx HTTPS)**.
- Prevenir regresiones y vulnerabilidades críticas mediante verificación automatizada en pipelines de **Integración Continua (CI/CD)** y suites dedicadas de seguridad.

### 1.2 Objetivos Específicos
1. Validar la lógica de negocio aislada (cálculo de multas, topes globales, reglas de renovación, validadores ISBN/contraseñas, cifrado TOTP/AES-256-GCM y sanitización de búsquedas) mediante pruebas unitarias con reporte de cobertura.
2. Verificar la persistencia transaccional ACID, llaves foráneas e integridad de migraciones SQL (`V1` a `V9`) mediante pruebas de integración contra PostgreSQL real.
3. Comprobar de extremo a extremo los flujos críticos del sistema: autenticación JWT, MFA/TOTP con *step-up*, recuperación de contraseña vía SMTP, rutas seguras RBAC y aislamiento por propietario, inscripción con reCAPTCHA, catalogación por ISBN/MinIO, autopréstamo con autorización, devoluciones/multas, auditoría y sincronización *offline*.
4. Validar controles de seguridad OWASP (autenticación, autorización por defecto, SQLi, XSS, CSRF/CORS, *mass assignment*, *rate limiting* y cabeceras HTTP/TLS).
5. Verificar el comportamiento operativo del entorno productivo en `https://biblio-tk.duckdns.org` (TLS 1.2/1.3, redirección HTTPS, `/api/health`, bloqueo de `/docs`, logging y monitoreo).

---

## 2. Alcance de las Pruebas

### 2.1 Módulos y Componentes Dentro del Alcance

| Módulo / Capa | Repositorio | Funcionalidades Cubiertas |
| :--- | :--- | :--- |
| **Autenticación, Sesión y Recuperación** | `bibliotk-backend` / `bibliotk-frontend` | Login por correo o matrícula (`POST /auth/login`), detección de sesión expirada, recuperación de contraseña (`POST /auth/password/solicitar` y `POST /auth/password/restablecer`), invalidación de JWT previos (`password_actualizado_en`) y envío SMTP. |
| **MFA (TOTP) y Step-Up** | `bibliotk-backend` / `bibliotk-frontend` / `bibliotk-infra` (`V5`) | Enrolamiento obligatorio de personal (`ADMIN`/`BIBLIOTECARIO`), códigos de respaldo de un solo uso, bloqueo por intentos fallidos, prueba temporal `X-MFA-Proof` en operaciones sensibles, estado MFA del personal y reinicio administrativo de MFA. |
| **Autorización Global y RBAC** | `bibliotk-backend` / `bibliotk-frontend` | Política *secure-by-default* (`JwtAuthGuard` y `RolesGuard` globales), aislamiento por propietario (`assertPropietario`), guards de rutas Angular (`authGuard`, `roleGuard`). |
| **Catálogo Público y Recomendaciones** | `bibliotk-backend` / `bibliotk-frontend` / `bibliotk-infra` (`V2`) | Búsqueda con índices `pg_trgm`, filtros por categoría y disponibilidad, detalle de libro con ubicación topográfica y recomendaciones. |
| **Catalogación, ISBN y MinIO** | `bibliotk-backend` / `bibliotk-frontend` / `bibliotk-infra` (`V6`) | Consulta ISBN multi-proveedor (Google Books, OpenLibrary, Crossref), descarga y almacenamiento local en MinIO (`/uploads/`), alta por lote y manual, `costo_estimado`, ubicaciones por ejemplar, captura fotográfica con liberación de cámara. |
| **Usuarios, Personal y Credencial QR** | `bibliotk-backend` / `bibliotk-frontend` / `bibliotk-infra` (`V3`) | Solicitud pública con Google reCAPTCHA y consentimiento legal, dictamen administrativo, emisión/consulta de credencial QR, CRUD de personal (`ADMIN`). |
| **Préstamos, Renovaciones y Autopréstamo** | `bibliotk-backend` / `bibliotk-frontend` / `bibliotk-infra` (`V7`, `V8`) | Registro de préstamo en mostrador, vista previa de ejemplar, solicitudes pendientes de autopréstamo con autorización obligatoria de bibliotecario, límite de 1 renovación en ventana de 3 días previos al vencimiento, devolución con inspección física. |
| **Multas y Parámetros Globales** | `bibliotk-backend` / `bibliotk-frontend` | Generación automática de adeudos por retraso/daño, pago en efectivo y condonación (con MFA *step-up*), validación de topes globales (`1–31` días, `$0–$100 MXN`). |
| **Modo Offline (PWA / IndexedDB)** | `bibliotk-backend` / `bibliotk-frontend` / `bibliotk-infra` (`V4`) | Service Worker (`ngsw-config.json`), cola local en `IndexedDB` (`offline-queue-db`), caché de catálogos/lectores y sincronización idempotente por lote (`POST /sync/batch`). |
| **Auditoría, Observabilidad e Infraestructura** | `bibliotk-backend` / `bibliotk-infra` | Bitácora forense (`logs_sistema`), `GET /health`, `GET /health/metrics`, logs JSON en NestJS/Nginx, TLS/HTTPS, rate limiting y respaldos cifrados PostgreSQL. |

### 2.2 Exclusiones Explícitas
- Pruebas de rendimiento destructivas (DDoS / carga masiva > 1,000 req/s) contra el servidor de producción `https://biblio-tk.duckdns.org`, para no afectar disponibilidad real ni disparar bloqueos permanentes de IP.
- Pruebas de penetración contra infraestructura externa de terceros (Google reCAPTCHA, Google Books API, OpenLibrary, Crossref, Let's Encrypt, servidores SMTP externos), las cuales se simulan/mockean en entornos de prueba mediante inyección de dependencias (`Mailpit` en dev, stubs deterministas en E2E).

---

## 3. Tipos de Pruebas y Estrategia

```mermaid
flowchart TD
  A["Commit / Pull Request"] --> B["Hooks Locales: Husky + lint-staged + Commitlint"]
  B --> C["Pruebas Unitarias (Jest Backend / Vitest Frontend)"]
  C --> D["Build de Produccion + Lint + Config Compose/Nginx"]
  D --> E["Integracion y E2E BD (Supertest + PostgreSQL 16 + Flyway V1..V11)"]
  E --> F["Suite de Seguridad (RBAC, JWT, SQLi, XSS, Rate Limit, Headers)"]
  F --> G["Despliegue CD a VPS (GHCR + deploy-vps.sh + Healthcheck)"]
  G --> H["Verificacion Post-Despliegue HTTPS/TLS y Monitoreo"]
```

| Tipo de Prueba | Propósito | Responsable de Ejecución | Frecuencia |
| :--- | :--- | :--- | :--- |
| **Estática y Contrato** | Validar estilo, tipos estrictos (cero `any`), mensajes de commit, sintaxis Docker/Nginx y sincronización OpenAPI | Husky local + GitHub Actions (`CI Develop`, `CI Angular`, `CI Infra`) | En cada commit, PR y push |
| **Unitaria** | Verificar servicios, controladores, DTOs, guards, interceptores, utilidades y componentes Angular de forma aislada | Desarrolladores + GitHub Actions | En cada PR / push a `develop` y `main` |
| **Integración (API + BD + Infra)** | Validar transacciones Drizzle ORM, restricciones SQL, migraciones Flyway `V1..V11`, almacenamiento y flujos completos Frontend–Backend–BD | Equipo QA / Desarrollo | En cada cambio de esquema/flujo y pre-release |
| **Funcional / E2E** | Validar casos de uso completos (login, MFA, recuperación de contraseña, rutas seguras, catalogación, circulación, multas, auditoría) | Equipo QA / Desarrollo | Pre-release `v1.0.0` |
| **Seguridad** | Comprobar ausencia de fallos OWASP (BOLA/IDOR, bypass auth, SQLi, XSS, CSRF/CORS, mass assignment, fuerza bruta, exposición `/docs`) | Líder Técnico / QA Seguridad | En cada cambio crítico de Auth/RBAC y pre-release |
| **Aceptación y Operación en Producción** | Confirmar TLS válido, redirección 80→443, cabeceras de seguridad, salud `/api/health`, logs y flujos en `https://biblio-tk.duckdns.org` | Product Owner + Scrum Master | En cada despliegue productivo |

---

## 4. Entornos de Prueba

1. **Entorno Local de Desarrollo (`bibliotk-infra/docker-compose.yml`):**
   - PostgreSQL 16 + Flyway (`V1..V11` + `R__seed_dev_data.sql`) + MinIO + **Mailpit** (captura SMTP local en puerto `8025`) + Backend NestJS (`watch`) + Frontend Angular (`4200`) + Nginx (`80`).
2. **Entorno Aislado E2E (`bibliotk-backend/test/jest-e2e.json`):**
   - Instancia temporal de PostgreSQL 16 migrada exclusivamente con `database/migrations/` (`V1..V11`, sin seeds obligatorios), `AppModule` real con `configureHttpSecurity()`, mocks únicamente en proveedores HTTP externos (`IsbnMetadataProvider`, `MAIL_TRANSPORTER`) y limpieza automática por corrida en `afterAll`.
3. **Entorno de Integración Continua (GitHub Actions `ubuntu-latest`):**
   - Node.js 22, PostgreSQL 16 en contenedor Docker, migración real Flyway, validación `nginx -t` con Nginx Alpine y compilación de imágenes Docker `linux/amd64`.
4. **Entorno de Producción (`https://biblio-tk.duckdns.org`):**
   - VPS Linux con `docker-compose.prod.yml`, redes segmentadas (`public-net` e `internal-net`), TLS Let's Encrypt y respaldos automatizados.

---

## 5. Criterios de Entrada, Salida, Suspensión y Aceptación

### 5.1 Criterios de Entrada
- Código compilando sin errores (`npm run build`) y sin advertencias bloqueantes de linter (`npm run lint`).
- Migraciones SQL (`V1..V11`) aplicadas limpiamente en PostgreSQL 16 mediante Flyway sin errores de checksum.
- Variables de entorno requeridas validadas contra esquema Zod (`env.validation.ts`) y `docker compose config -q`.

### 5.2 Criterios de Suspensión y Reanudación
- **Suspensión:** Fallo en la migración Flyway, caída de la base de datos de pruebas, falla de compilación en `develop`, o detección de una vulnerabilidad **Crítica** (ej. ruta administrativa expuesta sin autenticación).
- **Reanudación:** Corrección integrada vía Pull Request con pipeline de CI en verde (`success`) y verificación de no regresión.

### 5.3 Criterios de Aceptación para Release `v1.0.0`
- **100%** de las suites unitarias aprobadas en Backend (Jest) y Frontend (Vitest), con meta objetivo de cobertura global $\ge 65\%$ y $\ge 80\%$ en módulos críticos de autenticación, seguridad y reglas de negocio.
- **100%** de las pruebas de integración y E2E (`app`, `flujos-criticos`, `mfa`, `password-reset`, `autorizacion`, `seguridad`, `sesiones`) aprobadas contra PostgreSQL real `V1..V11`.
- **0 defectos Críticos o Altos abiertos** al momento de liberar la etiqueta `v1.0.0`.
- **100%** de los controles de seguridad HTTP/TLS y bloqueo de `/docs` verificados en `https://biblio-tk.duckdns.org`.
- Documentación de casos de prueba, defectos, release/rollback, monitoreo y manual de usuario actualizada en `bibliotk-docs/`.

---

## 6. Herramientas de Prueba y Calidad

| Categoría | Herramienta | Uso en Biblio-TK |
| :--- | :--- | :--- |
| **Pruebas Unitarias Backend** | Jest 30 + `ts-jest` + `@nestjs/testing` | Suites `src/**/*.spec.ts` y reporte de cobertura (`npm run test:cov`). |
| **Pruebas Unitarias Frontend** | Vitest ~4.0.8 + `@angular/build:unit-test` + `jsdom` + `fake-indexeddb` + `@vitest/coverage-v8` (`npm run test:cov`, `frontend#131`) | Suites `src/**/*.spec.ts` incluyendo persistencia offline simulada en IndexedDB. |
| **Pruebas Integración / E2E API** | Supertest 7 + Jest E2E + PostgreSQL 16 + Flyway 10.22 | Validación HTTP real de controladores, guards, Drizzle ORM y transacciones ACID. |
| **Pruebas SMTP en Dev** | Mailpit (`axllent/mailpit`) | Recepción e inspección de correos reales de recuperación de contraseña en local. |
| **Análisis Estático y Git Hooks** | ESLint 9/10 + Prettier 3 + Husky 9 + `lint-staged` + Commitlint | Cumplimiento de tipado estricto (cero `any`) y *Conventional Commits*. |
| **CI/CD y Validación Infra** | GitHub Actions + Docker Buildx + Nginx Alpine (`nginx -t`) | Ejecución automática de validaciones, migraciones Flyway reales y despliegue VPS. |
| **Verificación Seguridad / Prod** | `curl`, `openssl s_client`, `gh` CLI | Verificación de TLS, cabeceras HSTS/CSP, códigos HTTP y trazabilidad de issues/PRs. |

---

## 7. Matriz de Responsables

| Integrante | Rol en el Equipo | Responsabilidades de Calidad y Pruebas |
| :--- | :--- | :--- |
| **José Enrique Güereca Muñoz** | *Product Owner* / Líder Infra & Seguridad | Definición de criterios de aceptación, arquitectura de seguridad (RBAC, MFA, Nginx TLS/Headers), CI/CD, infraestructura (`bibliotk-infra#6`), monitoreo y validación en producción. |
| **Jesús Manuel De La Rosa Guillén** | *Scrum Master* / QA & Coordinación | Seguimiento del tablero de issues/bugs en GitHub, revisión de Pull Requests, validación de flujos E2E, control de *release* y consolidación documental. |
| **David Jonatan Castañeda Valenzuela** | *Development Team* (Frontend / Catalogación / UI) | Pruebas unitarias en Angular/Vitest, resolución de defectos UI/accesibilidad (`#121`, `#122`, `#123`) y validación de flujos de catalogación y configuración. |
| **Iker Jesús Flores Luna** | *Development Team* (Backend / Circulación / Auth) | Pruebas unitarias Jest y E2E Supertest (autenticación, préstamos, renovaciones, multas, recuperación de contraseña y seguridad RBAC). |
| **Jesús Emilio Olvera Cortinas** | *Development Team* (Frontend / Offline / Lector) | Pruebas del portal lector, credencial QR, autopréstamo, modo *offline* PWA/IndexedDB y documentación de manual de usuario. |

---

## 8. Referencias

- [Unidad 1 — Análisis, Planeación y Arquitectura del Sistema](../Unidad1.md)
- [Unidad 2 — Maquetado, Control de Versiones y Modelado del Sistema](../Unidad2.md)
- [Guía Práctica de Pruebas E2E en Biblio-TK Backend](../../bibliotk-backend/docs/GUIA_PRUEBAS_E2E.md) *(en repositorio `bibliotk-backend`)*
- Siguiente documento: [02 — Pruebas Unitarias](./02-pruebas-unitarias.md)

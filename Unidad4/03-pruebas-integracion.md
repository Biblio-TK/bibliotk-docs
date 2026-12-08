# Pruebas de Integración (Frontend — Backend — Base de Datos) — Biblio-TK v1.0.0

Este documento detalla la estrategia, arquitectura y ejecución de las **pruebas de integración** entre las distintas capas de **Biblio-TK**: aplicación web **Angular 21 PWA**, proxy inverso **Nginx**, API **NestJS**, base de datos **PostgreSQL 16** (migrada con **Flyway `V1`–`V9`**), almacenamiento **MinIO S3** y servidor **SMTP / Mailpit**.

---

## 1. Arquitectura Integrada bajo Prueba

```mermaid
sequenceDiagram
  autonumber
  participant UI as "Angular 21 PWA (Browser / IndexedDB)"
  participant NGX as "Nginx Reverse Proxy (/api, /uploads)"
  participant API as "NestJS AppModule (Guards, Pipes, Services)"
  participant DB as "PostgreSQL 16 (Flyway V1..V11 + Drizzle)"
  participant EXT as "MinIO S3 / SMTP Mailpit"

  UI->>NGX: "HTTP + Bearer JWT (+ X-MFA-Proof)"
  NGX->>API: "Proxy /api/* -> backend:3000/*"
  API->>API: "ThrottlerGuard -> JwtAuthGuard -> RolesGuard -> ValidationPipe"
  API->>DB: "Transacciones ACID (Drizzle ORM + Logs Auditoria)"
  API->>EXT: "PutObject MinIO / sendMail SMTP"
  DB-->>API: "Filas persistidas / Constraints"
  API-->>NGX: "JSON Tipado (DTO)"
  NGX-->>UI: "HTTP 200/201 + Headers Seguridad"
```

---

## 2. Capas de Integración Verificadas

### 2.1 Integración Backend — PostgreSQL 16 — MinIO / SMTP (`test/*.e2e-spec.ts`)
El backend cuenta con una arquitectura de pruebas de integración real definida en `bibliotk-backend/docs/GUIA_PRUEBAS_E2E.md` y `bibliotk-backend/test/e2e-helpers.ts`:

- **Base de datos real:** Se levanta un contenedor limpio de PostgreSQL 16 (`postgres:16-alpine`) migrado únicamente con los scripts oficiales de `bibliotk-infra/database/migrations/` (`V1` a `V9`). No se mockean repositorios ni Drizzle ORM.
- **Aplicación real:** `createE2eApp()` instancia `AppModule` completo aplicando `configureHttpSecurity(app, configService)` (Helmet, CORS, `trust proxy`, `ValidationPipe` con `whitelist: true` y `forbidNonWhitelisted: true`).
- **Aislamiento de red externa:** Únicamente se sustituyen fronteras de red externas (`IsbnMetadataProvider` por `MockIsbnMetadataProvider` y `MAIL_TRANSPORTER` por un stub que captura el correo completo para extraer el token de recuperación).
- **Integridad referencial y limpieza:** Cada corrida usa identificadores únicos (timestamp, ISBN-13 válidos e IPs sintéticas en `X-Forwarded-For`) y ejecuta `cleanupE2eRecords()` en `afterAll` respetando el orden inverso de llaves foráneas (`logs_sistema` → `multas` → `prestamos` → `ejemplares` → `libros_autores` → `libros` → `autores` → `categorias` → `credenciales_qr` → `tokens_recuperacion_password` → `usuarios`).

### 2.2 Integración Infraestructura — SQL Migrations (`bibliotk-infra`)
En cada cambio de esquema y en CI (`CI - Validate Infrastructure & SQL Migrations`), se valida la integración real entre:
- `docker-compose.yml` / `docker-compose.prod.yml` (`docker compose config -q`).
- `nginx/default.conf` y `nginx/prod.conf` (`nginx -t` en contenedor `nginx:alpine`), asegurando el enrutamiento `/api/*` → `backend:3000`, `/uploads/*` → `minio:9000` y `/` → `frontend:80`.
- Ejecución real de `flyway migrate` (`V1` a `V9`) contra PostgreSQL 16 recién inicializado.

### 2.3 Integración Frontend — Backend — Base de Datos
La integración extremo a extremo entre la SPA Angular (`src/app/core/api` generado desde `openapi.json`) y el backend se valida sobre los entornos integrados (`docker compose --profile full up` con Mailpit y en `https://biblio-tk.duckdns.org`), cubriendo interceptores JWT/step-up/sesión expirada, carga de portadas multipart a MinIO, flujo PWA *offline* con `IndexedDB` y manejo de errores HTTP tipados.

---

## 3. Flujos Completos de Integración Documentados

| ID Flujo | Flujo Integrado (Frontend ↔ Nginx ↔ Backend ↔ BD/MinIO/SMTP) | Tablas / Servicios Involucrados | Suite / Validación |
| :---: | :--- | :--- | :--- |
| **INT-01** | **Inscripción Pública, reCAPTCHA, Dictamen y Credencial QR:** Registro en `/solicitar-acceso` → verificación `siteverify` → almacenamiento `PENDIENTE` → aprobación por `ADMIN`/`BIBLIOTECARIO` → generación de `credenciales_qr` → lectura en `/lector/credencial`. | `usuarios`, `credenciales_qr`, `logs_sistema`, `RecaptchaService` | `flujos-criticos.e2e-spec.ts` + Angular `padron-page` / `credencial-page` |
| **INT-02** | **Catalogación ISBN, Descarga de Portadas a MinIO y Catálogo Público:** Escaneo/consulta ISBN → consulta externa o `LOCAL_DB` → descarga y persistencia en bucket MinIO `/uploads/portadas/...` → alta de lote con `costo_estimado` (`V6`) y ubicaciones → consulta con índices `pg_trgm` (`V2`) en `/catalogo`. | `libros`, `ejemplares`, `autores`, `categorias`, `MinIO S3`, `logs_sistema` | `flujos-criticos.e2e-spec.ts` + PR `backend#82` |
| **INT-03** | **Autopréstamo, Autorización en Mostrador, Renovación y Devolución con Multa:** Lector crea solicitud pendiente (`V7`) en `/lector/autoprestamo` → Bibliotecario valida y autoriza en mostrador → Lector renueva dentro de ventana de 3 días (máx. 1 vez, `V8`) → Devolución con daño físico → creación automática de multa y registro forense. | `solicitudes_autoprestamo`, `prestamos`, `ejemplares`, `multas`, `configuracion_sistema`, `logs_sistema` | `flujos-criticos.e2e-spec.ts` + PR `backend#73/#74` + PR `frontend#110/#111` |
| **INT-04** | **Recuperación de Contraseña Self-Service (Angular ↔ NestJS ↔ PostgreSQL `V9` ↔ SMTP/Mailpit):** Usuario solicita en `/recuperar-password` → `POST /auth/password/solicitar` guarda hash SHA-256 en `tokens_recuperacion_password` → envío HTML/texto vía Nodemailer/SMTP → clic en enlace `/restablecer-password?token=...` → `POST /auth/password/restablecer` actualiza `password_hash`, marca `usado_en`, actualiza `password_actualizado_en` (invalidando JWT previos) y audita. | `usuarios`, `tokens_recuperacion_password`, `logs_sistema`, `MailService`, Mailpit | `password-reset.e2e-spec.ts` + PR `frontend#126` + `infra#24` |
| **INT-05** | **MFA (TOTP) y Verificación Step-Up (`X-MFA-Proof`):** Login personal → enrolamiento `otpauth://` cifrado AES-256-GCM (`V5`) → emisión de 10 códigos de respaldo → interceptor Angular `mfa-step-up.interceptor.ts` solicita `POST /auth/mfa/step-up` ante acciones delicadas (condonar multas, dar de baja ejemplares/usuarios, reiniciar MFA de colaborador). | `mfa_credenciales`, `mfa_codigos_respaldo`, `mfa_stepup_pruebas`, `logs_sistema` | `mfa.e2e-spec.ts` + PR `backend#81` + PR `frontend#125` |
| **INT-06** | **Sincronización Offline del Mostrador (`IndexedDB` ↔ NestJS ↔ PostgreSQL `V4`):** Operación sin red guardada en `offline-queue-db` → reconexión detectada por `ConnectivityObserverService` → envío idempotente en `POST /sync/batch` con `client_operation_id` único → actualización en PostgreSQL y registro en `cola_sincronizacion_offline`. | `cola_sincronizacion_offline`, `prestamos`, `ejemplares`, `IndexedDB` | `sync-offline.service.spec.ts` + `offline-sync.service.spec.ts` + PR `frontend#127` |

---

## 4. Procedimiento Reproducible de Pruebas de Integración (Backend + Flyway `V1..V11`)

```bash
# 1. Levantar PostgreSQL 16 aislado para pruebas
docker run -d --name bibliotk-pg-e2e \
  -e POSTGRES_USER=bibliotk \
  -e POSTGRES_PASSWORD=bibliotk_e2e_pass \
  -e POSTGRES_DB=bibliotk_e2e \
  -p 5439:5432 \
  postgres:16-alpine

# 2. Aplicar todas las migraciones Flyway V1..V11 desde bibliotk-infra/
docker run --rm --network host \
  -v "$(pwd)/database/migrations:/flyway/sql/migrations:ro" \
  flyway/flyway:10.22.0 \
  -url="jdbc:postgresql://127.0.0.1:5439/bibliotk_e2e" \
  -user="bibliotk" \
  -password="bibliotk_e2e_pass" \
  -locations="filesystem:/flyway/sql/migrations" \
  migrate

# 3. Ejecutar las suites E2E/Integración desde bibliotk-backend/
DATABASE_URL="postgresql://bibliotk:bibliotk_e2e_pass@127.0.0.1:5439/bibliotk_e2e" \
JWT_SECRET="clave-super-secreta-e2e-minimo-16-caracteres" \
CORS_ORIGIN="http://localhost:4200" \
NODE_ENV="test" \
npm run test:e2e

# 4. Limpiar contenedor temporal
docker rm -f bibliotk-pg-e2e
```

---

## 5. Evidencias de Ejecución

- **Validación de migraciones Flyway y Nginx en CI (`bibliotk-infra`):** Ejecutada en cada PR/push en GitHub Actions (`evidencias/github-ci-runs.txt`, ej. Run [`47992334160`](https://github.com/Biblio-TK/bibliotk-infra/actions/runs/47992334160) exitoso para `V9__password_reset.sql` y Mailpit).
- **Verificación de integración en producción (`Frontend ↔ Nginx ↔ Backend ↔ PostgreSQL`):** Confirmada con `GET https://biblio-tk.duckdns.org/api/health` → `200 OK {"status":"ok","database":"up"}` (`evidencias/produccion-https-check.txt`).
- **Ejecución consolidada local sobre `origin/develop` (`e967dc6`):** las 7 suites (`app` 2, `autorizacion` 20, `flujos-criticos` 12, `mfa` 8, `password-reset` 11, `seguridad` 23, `sesiones` 9) pasan **85/85** contra PostgreSQL 16 con `V1..V11` ([backend-e2e-integracion.txt](./evidencias/backend-e2e-integracion.txt)). `password-reset` incluye la recuperación por pregunta secreta (`backend#86`) y `sesiones` la multisesión con cierre remoto (`backend#85`).
- **Flujo integrado en navegador (Angular ↔ NestJS ↔ PostgreSQL ↔ SMTP):** entorno local levantado con `make up-db` y el seed de desarrollo. La solicitud en `/recuperar-password` genera el token en `password_reset_tokens`, el backend envía el correo por SMTP a **Mailpit** y el enlace abre `/restablecer-password?token=…`:

  ![Recuperación de contraseña con correo capturado en Mailpit](./evidencias/capturas/ui-recuperar-password.png)

- **Sincronización offline:** el panel *Buffer y Modo Offline* del bibliotecario muestra la cola de IndexedDB (`bibliotk_offline_db`) y el estado de conexión contra `POST /sync/batch` (ver la tercera vista de [`ui-bibliotecario-mostrador-offline.png`](./evidencias/capturas/ui-bibliotecario-mostrador-offline.png)).

> [!NOTE]
> No se adjuntan capturas de DevTools en producción: la integración en `https://biblio-tk.duckdns.org` se respalda con la respuesta real de `/api/health` y el detalle TLS ([`produccion-https-check.txt`](./evidencias/produccion-https-check.txt), [`produccion-https-candado.png`](./evidencias/capturas/produccion-https-candado.png)), sin usar credenciales reales de producción en capturas.

---

## 6. Referencias

- Documento anterior: [02 — Pruebas Unitarias](./02-pruebas-unitarias.md)
- Siguiente documento: [04 — Pruebas Funcionales / E2E](./04-pruebas-funcionales-e2e.md)

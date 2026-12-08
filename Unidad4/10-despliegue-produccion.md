# Despliegue en Producción / Entorno Final — Biblio-TK v1.0.0

Este documento describe la arquitectura, configuración de seguridad, variables de entorno, guía de despliegue y **evidencias reales de operación** del entorno productivo desplegado en **`https://biblio-tk.duckdns.org`**.

---

## 1. Topología del Entorno Productivo

La aplicación se ejecuta sobre una **VPS Linux** mediante contenedores Docker orquestados con [`bibliotk-infra/docker-compose.prod.yml`](../../bibliotk-infra/docker-compose.prod.yml), garantizando aislamiento estricto de red, ausencia de herramientas de desarrollo (sin Adminer ni seeds dev) y exposición única a través de **Nginx HTTPS**.

```mermaid
flowchart TB
  USR["Usuarios / Navegadores / PWA"] -->|"HTTPS 443 (TLS 1.2/1.3) / HTTP 80->443"| NGX["bibliotk-nginx-prod (public-net)"]
  subgraph PUBLIC["public-net (Red Proxy/Edge)"]
    NGX -->|"/ -> :80"| FE["bibliotk-frontend-prod (Angular SPA/PWA)"]
    NGX -->|"/api/* -> :3000"| BE["bibliotk-backend-prod (NestJS no-root)"]
    NGX -->|"/uploads/* -> :9000 (solo GET/HEAD)"| MN["bibliotk-minio-prod (S3)"]
  end
  subgraph INTERNAL["internal-net (internal: true — Sin salida ni exposicion externa)"]
    BE -->|":5432"| DB[("bibliotk-db-prod (PostgreSQL 16)")]
    BE -->|":9000 S3"| MN
    FW["bibliotk-flyway-prod (V1..V11)"] -->|migrate| DB
    BK["bibliotk-db-backup-prod (Cron 02:00 AES-256)"] -->|pg_dump| DB
  end
```

### Servicios en Producción y Cuotas de Recursos

| Contenedor | Imagen / Build | Red(es) | Límites (`CPU / RAM`) | Propósito |
| :--- | :--- | :--- | :---: | :--- |
| **`bibliotk-nginx-prod`** | `nginx:1.27-alpine` | `public-net` | `0.5 CPU / 256 MB` | Único servicio con puertos expuestos (`80`, `443`). Terminación TLS, cabeceras de seguridad, Gzip, *rate limiting* y proxy inverso. |
| **`bibliotk-frontend-prod`** | `ghcr.io/biblio-tk/bibliotk-frontend:develop` | `public-net` | `0.25 CPU / 128 MB` | SPA/PWA Angular compilada con inyección en runtime de `RECAPTCHA_SITE_KEY` (`env-config.js`) sin caché de `ngsw.json`. |
| **`bibliotk-backend-prod`** | `ghcr.io/biblio-tk/bibliotk-backend:develop` | `public-net`, `internal-net` | `1.0 CPU / 512 MB` | API REST NestJS ejecutada bajo usuario no-root (`node`), `NODE_ENV=production`. |
| **`bibliotk-db-prod`** | `postgres:16-alpine` | `internal-net` | `1.0 CPU / 1 GB` | Motor relacional PostgreSQL 16 sin puerto público expuesto. |
| **`bibliotk-flyway-prod`** | `flyway/flyway:10.22.0` | `internal-net` | `0.5 CPU / 512 MB` | Ejecución controlada de `database/migrations/` (`V1..V11`, sin seeds). |
| **`bibliotk-minio-prod`** | `pgsty/minio:latest` | `public-net`, `internal-net` | `0.5 CPU / 512 MB` | Almacenamiento S3-compatible persistente para portadas y fotografías (`bibliotk-uploads`). |
| **`bibliotk-db-backup-prod`** | `bibliotk-db-backup:prod` | `internal-net` | `0.25 CPU / 256 MB` | Respaldos automáticos diarios (`02:00 AM`), retención 7 diarios / 4 semanales y cifrado opcional AES-256-CBC. |

---

## 2. Seguridad HTTPS/TLS y Configuración de Nginx (`nginx/prod.conf`)

- **Certificados SSL/TLS:** Emitidos por **Let's Encrypt** (`CN=biblio-tk.duckdns.org`) con desafío HTTP-01 (`/.well-known/acme-challenge/`).
- **Protocolos y Cifrados:** Solo `TLSv1.2` y `TLSv1.3` con *ciphers* ECDHE/CHACHA20, HTTP/2 habilitado y `server_tokens off`.
- **Redirección Automática:** Todo tráfico en puerto `80` recibe `301 Moved Permanently` hacia `https://$host$request_uri`.
- **Control de Caché PWA:** `index.html`, `env-config.js`, `ngsw.json`, `ngsw-worker.js` y `manifest.webmanifest` se sirven con `Cache-Control: no-cache, no-store, must-revalidate`, mientras los *bundles* con hash tienen caché `immutable` de 1 año.
- **Protección de Endpoints:**
  - `/api/auth/login`: `5 req/min` (`burst=5`).
  - `/api/auth/` y `/api/usuarios/solicitud`: `20 req/min` y `5 req/min`.
  - `/api/catalogo`: `10 req/s` (`burst=20`).
  - `/docs`: bloqueado explícitamente con `404` JSON en producción.
  - `/uploads/*`: limitado a `GET` y `HEAD` (`limit_except`), sin ejecución de scripts.

---

## 3. Variables de Entorno de Producción (Sin Secretos)

Referencia de variables obligatorias y configurables en `.env.prod` (plantilla `.env.prod.example`):

| Categoría | Variables | Notas Operativas |
| :--- | :--- | :--- |
| **Base de Datos** | `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Obligatorias (`${VAR:?error}` sin fallbacks inseguros). |
| **Autenticación y MFA** | `JWT_SECRET`, `JWT_EXPIRES_IN` (`8h`), `MFA_ENFORCED` (`true`), `MFA_ENCRYPTION_KEY` (32 bytes base64), `MFA_ISSUER` (`Biblio-TK`) | `MFA_ENCRYPTION_KEY` es obligatoria cuando `NODE_ENV=production` para cifrar secretos TOTP con AES-256-GCM. |
| **Dominio, CORS y Proxy** | `CORS_ORIGIN`, `FRONTEND_URL` (`https://biblio-tk.duckdns.org`), `NGINX_BIND_ADDRESS`, `NGINX_PORT`, `NGINX_HTTPS_PORT`, `SSL_CERTS_DIR` | En VPS compartida permite bind `127.0.0.1` detrás de Nginx del host con `real_ip_header X-Forwarded-For`. |
| **Correo SMTP (Reset Password)** | `SMTP_HOST`, `SMTP_PORT` (`587`), `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `PASSWORD_RESET_TTL_MINUTES` (`30`) | `SMTP_HOST` y `FRONTEND_URL` son obligatorias en `docker-compose.prod.yml` tras `infra#24` (`V9`). |
| **reCAPTCHA y APIs Externas** | `RECAPTCHA_SECRET_KEY`, `RECAPTCHA_SITE_KEY`, `RECAPTCHA_VERIFY_URL`, `GOOGLE_BOOKS_API_URL`, `OPEN_LIBRARY_API_URL`, `EXTERNAL_API_TIMEOUT_MS` | `RECAPTCHA_SECRET_KEY` y `RECAPTCHA_SITE_KEY` obligatorias en producción. |
| **MinIO S3 y Respaldos** | `MINIO_ROOT_USER`, `MINIO_ROOT_PASSWORD`, `MINIO_BUCKET`, `S3_REGION`, `TZ`, `BACKUP_CRON`, `BACKUP_RETENTION_DAILY`, `BACKUP_RETENTION_WEEKLY`, `BACKUP_ENCRYPTION_KEY` | Respaldos persistidos en `./backups/` con retención automática. |

> [!NOTE]
> **Incidencia operativa resuelta (`BUG-015` / Run `#47992505642`):** el despliegue de `V9__password_reset.sql` falló porque `.env.prod` de la VPS no tenía `FRONTEND_URL` ni `SMTP_*`. Se agregaron y el run [`48106275829`](https://github.com/Biblio-TK/bibliotk-infra/actions/runs/48106275829) volvió a verde; después, el run [`48112496692`](https://github.com/Biblio-TK/bibliotk-infra/actions/runs/48112496692) llevó producción a `V11`. Regla derivada: toda variable nueva obligatoria se agrega a `.env.prod` en la VPS **antes** de mergear su PR de infra.

---

## 4. Despliegue en Servidor Local / On-Premise (Rocky Linux) — **fuera de alcance de v1.0.0**

> [!WARNING]
> Esta sección es una **guía propuesta**, no algo implementado en `v1.0.0`: `scripts/deploy.sh`, `bibliotk.service` y la integración con NUT no existen todavía en `bibliotk-infra`. Quedan como trabajo posterior en `bibliotk-infra#6` (abierta). Lo que sí está implementado para el despliegue es `scripts/deploy-vps.sh` (VPS con CD desde GitHub Actions), `backup-db.sh`, `restore-db.sh` y los healthchecks de `docker-compose.prod.yml`.

Diseño propuesto para el **Riesgo #8 y #9** (operación en infraestructura local institucional):
- **Script automatizado `scripts/deploy.sh`:** Valida existencia de `.env`/`.env.prod`, verifica sintaxis `docker compose config -q`, aplica migraciones Flyway, levanta contenedores y comprueba estado `healthy` de `db`, `minio`, `backend`, `frontend` y `nginx`.
- **Firewall (`firewalld`):** Permitir únicamente `80/tcp` y `443/tcp` (`firewall-cmd --permanent --add-service={http,https} && firewall-cmd --reload`), manteniendo `5432`, `3000` y `9000` cerrados al exterior.
- **Arranque automático (`systemd`):** Servicio `bibliotk.service` ejecutando `docker compose --env-file .env.prod -f docker-compose.prod.yml up -d` al iniciar el host.
- **Protección eléctrica (UPS / NUT):** Integración de `upsmon` para ejecutar `docker compose stop -t 30` antes del apagado del servidor y prevenir corrupción del volumen PostgreSQL.

---

## 5. Evidencias Reales de Verificación en Producción (`8 de diciembre de 2026`)

Salida verificada en vivo desde [`evidencias/produccion-https-check.txt`](./evidencias/produccion-https-check.txt):

| Verificación | Comando / Endpoint | Resultado Real Obtenido | Estado |
| :--- | :--- | :--- | :---: |
| **Redirección HTTP → HTTPS** | `curl -sI http://biblio-tk.duckdns.org` | `HTTP/1.1 301 Moved Permanently` → `Location: https://biblio-tk.duckdns.org/` | ✅ **Verificado** |
| **Certificado TLS Let's Encrypt** | `openssl s_client -connect biblio-tk.duckdns.org:443` | `issuer=C=US, O=Let's Encrypt, CN=YE2`, `subject=CN=biblio-tk.duckdns.org`, válido `Dec 6 2026` → `Mar 6 2027` | ✅ **Verificado** |
| **Cabeceras de Seguridad HTTP/2** | `curl -sI https://biblio-tk.duckdns.org` | `HTTP/2 200` con `strict-transport-security`, `x-content-type-options: nosniff`, `x-frame-options: SAMEORIGIN`, `referrer-policy`, `permissions-policy`, `content-security-policy` y `cache-control: no-cache, no-store` | ✅ **Verificado** |
| **Salud API y PostgreSQL** | `curl https://biblio-tk.duckdns.org/api/health` | `HTTP 200`: `{"status":"ok","database":"up","timestamp":"2026-12-08T13:45:20.854Z"}` | ✅ **Verificado** |
| **Bloqueo de `/docs`** | `curl https://biblio-tk.duckdns.org/docs` | `HTTP 404`: `{"statusCode":404,"error":"Not Found","message":"La documentacion interactiva no esta disponible en produccion."}` | ✅ **Verificado** |

- **Aplicación operativa con TLS válido:** detalle del certificado obtenido con `tls.connect` (cadena verificada, Let's Encrypt `YE2`, TLS 1.3) junto a la portada servida por `https://biblio-tk.duckdns.org`:

  ![Producción con certificado TLS válido](./evidencias/capturas/produccion-https-candado.png)

- **Migraciones en la VPS:** el job `deploy-infra` del run [`48112496692`](https://github.com/Biblio-TK/bibliotk-infra/actions/runs/48112496692) ejecutó Flyway sobre la BD de producción (`Current version of schema "public": 9` → `Successfully applied 2 migrations … now at version v11`), y los runs `48130483341` (backend) y `48150322563` (frontend) desplegaron las imágenes de `develop` ([`github-ci-runs.txt`](./evidencias/github-ci-runs.txt)). El estado de los contenedores con `docker compose ps` requiere acceso SSH a la VPS y no se incluye; el encabezado `X-Request-Id` en las respuestas de producción confirma que corre la versión con `backend#87` ([`produccion-monitoreo-metrics.txt`](./evidencias/produccion-monitoreo-metrics.txt)).

---

## 6. Referencias

- Documento anterior: [09 — Proceso de Liberación (Release)](./09-proceso-release.md)
- Evidencia HTTPS en vivo: [produccion-https-check.txt](./evidencias/produccion-https-check.txt)
- Siguiente documento: [11 — Monitoreo y Logging](./11-monitoreo-logging.md)

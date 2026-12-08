# Monitoreo y Logging — Biblio-TK v1.0.0

Este documento describe la arquitectura de **logging, auditoría y monitoreo** implementada en **Biblio-TK** en producción (`https://biblio-tk.duckdns.org`), cubriendo el registro de **accesos, errores y métricas operativas** sin sobrecargar los recursos de la VPS.

---

## 1. Arquitectura de Observabilidad

```mermaid
flowchart LR
  NGX["Nginx Reverse Proxy (access_log combined)"] --> DKR["Docker json-file (max-size 10m x 3)"]
  API["NestJS API (HttpLoggingMiddleware + HttpExceptionFilter)"] --> DKR
  API --> MTR["MetricsService (memoria: peticiones por status, latencia p50/p95, estado BD)"]
  API --> AUD[("PostgreSQL: logs_sistema (Bitacora Forense)")]
  HC["Docker Healthchecks (monitor-health.sh fuera de v1.0.0, infra#6)"] -->|"/api/health + TLS + Disco"| ALT["Bitacora Operativa / Alertas Cron"]
  ADM["Administrador"] -->|"GET /api/health/metrics (JWT + ADMIN)"| API
  ADM -->|"GET /api/auditoria/logs"| AUD
```

---

## 2. Pilares Implementados

### 2.1 Logging de Accesos y Errores en Aplicación (NestJS)
Para garantizar trazabilidad estructurada en producción (`NODE_ENV=production`):
- **Logger nativo NestJS en servicios críticos:** Ya activo en `IsbnMetadataProvider`, `RecaptchaService`, `MultasService`, `StorageService`, `MailService`, `DatabaseSeeder` y `MfaReset`.
- **Middleware Global de Accesos (`HttpLoggingMiddleware`, `src/common/observability/` — `bibliotk-backend#87`):**
  - Registra cada solicitud HTTP en una línea JSON hacia `stdout` (nivel `info` para `2xx/3xx`, `warn` para `4xx`, `error` para `5xx`):
    ```json
    {"timestamp":"2026-12-08T16:11:59.943Z","level":"warn","context":"HTTP","requestId":"6c042005-0e7d-4e08-b2a3-0db78a339790","method":"POST","path":"/auth/login","status":401,"ms":13.1,"userId":null,"ip":"::1"}
    ```
  - Es middleware y no interceptor porque en NestJS los interceptores se ejecutan después de los guards: un interceptor no vería los `401/403/429` de `JwtAuthGuard`, `RolesGuard` y `ThrottlerGuard`.
  - Devuelve la cabecera `X-Request-Id` en cada respuesta (reutiliza la entrante solo si cumple `[A-Za-z0-9._-]{8,64}`; si no, genera un UUID).
  - **Sin datos sensibles por diseño:** nunca escribe cuerpo, query string ni cabeceras, por lo que contraseñas, JWT, `X-MFA-Proof` y tokens de recuperación no llegan a los logs. En rutas con parámetros registra el patrón (`/usuarios/qr/:token`), no el valor.
- **Filtro Global de Excepciones (`HttpExceptionFilter`):**
  - Los `4xx` conservan exactamente el contrato HTTP estándar de NestJS (el acceso ya queda registrado como `warn` por el middleware).
  - Los `5xx` se registran con `context: "ExceptionFilter"`, `requestId`, mensaje y stack; al cliente solo le llega `{ statusCode, message, requestId }`, sin stack ni detalles internos.
- **Formato de logs de NestJS (`LOG_FORMAT`):** `json` por defecto con `NODE_ENV=production` (usa `ConsoleLogger({ json: true })`) y `pretty` en desarrollo. Lectura con `docker compose logs --no-log-prefix backend | jq` (ver README del backend).

### 2.2 Logging de Nginx (`nginx/prod.conf`)
Nginx registra accesos y errores hacia `stdout`/`stderr` con el formato `combined` por defecto de la imagen, que Docker guarda con la rotación de la sección 2.3:
- Los límites de tasa (`limit_req_zone` para catálogo, login, auth y registro) emiten advertencias (`limit_req_log_level warn`) al superar umbrales en `/api/auth/login` o `/api/catalogo`.
- **Fuera de alcance de v1.0.0:** un `log_format` JSON propio en Nginx. Para correlacionar con el backend se usa el `X-Request-Id` que devuelve la API.

### 2.3 Rotación y Retención de Logs en Docker (`docker-compose.prod.yml`)
Todos los servicios productivos (`db`, `flyway`, `minio`, `minio-init`, `backend`, `frontend`, `nginx`, `db-backup`) heredan el bloque `&default-logging`:
```yaml
x-logging: &default-logging
  driver: json-file
  options:
    max-size: "10m"
    max-file: "3"
```
Esto acota el consumo máximo por contenedor a `30 MB`, previniendo saturación de disco en la VPS.

### 2.4 Bitácora Forense de Auditoría (`logs_sistema`)
Complementario al logging técnico, **Biblio-TK** persiste eventos de negocio e incidentes de seguridad en PostgreSQL (`logs_sistema`), consultables por el rol `ADMIN` mediante `GET /auditoria/logs` y `GET /auditoria/logs/:id` y desde el panel administrativo de Angular (`auditoria-logs.component`):
- Inicios de sesión exitosos y fallidos, cambios de estado de cuentas (`dictaminar`), altas/bajas de libros y ejemplares, préstamos/devoluciones/multas, activación/step-up/reinicio de MFA y solicitudes/consumo de recuperación de contraseña.
- Cada registro almacena actor, acción, entidad afectada, detalle JSON, dirección IP y `User-Agent`.

---

## 3. Monitoreo de Salud y Métricas Operativas

### 3.1 Healthchecks de Contenedores y API
- **`GET /health` (`GET /api/health` vía Nginx):** Endpoint público ligero que ejecuta un `SELECT 1` real contra PostgreSQL (`AppService.checkHealth()`), respondiendo `200 OK` cuando la API y la base de datos están operativas o `503 Service Unavailable` si falla la conexión.
  - **Evidencia real en producción (8 dic 2026):** `{"status":"ok","database":"up","timestamp":"2026-12-08T13:45:20.854Z"}` (`evidencias/produccion-https-check.txt`).
- **Docker Healthchecks (`docker-compose.prod.yml` y `docker-compose.yml`):**
  - `db`: `pg_isready` cada `10s`.
  - `minio`: `curl -sf http://127.0.0.1:9000/minio/health/live` cada `10s`.
  - `backend`: `fetch('http://127.0.0.1:3000/health')` cada `15s`.
  - `frontend`: `wget -qO- http://127.0.0.1:80/manifest.webmanifest` cada `15s`.
  - `nginx`: `curl -sfk https://127.0.0.1:443/manifest.webmanifest` cada `15s`.

### 3.2 Endpoint de Métricas Operativas (`GET /health/metrics` — `bibliotk-backend#87`)
Protegido con `@Roles('ADMIN')` bajo los guards globales `JwtAuthGuard` y `RolesGuard` (`401` sin token, `403` con `LECTOR`), devuelve en tiempo real los datos de `MetricsService`:
- **Proceso:** `timestamp` y `uptimeSegundos`.
- **Tráfico HTTP:** `peticiones.total`, `peticiones.porStatus` (p. ej. `{"200":1200,"401":60}`) y `peticiones.porClase` (`2xx`, `4xx`, `5xx`).
- **Latencia:** `latenciaMs.p50` y `latenciaMs.p95` sobre las últimas 1000 peticiones (`muestras`).
- **Base de Datos:** `baseDeDatos.estado` (`up`/`down`) y `baseDeDatos.latenciaMs` de un `SELECT 1`.

Los contadores viven en memoria del proceso y se reinician con cada despliegue: sirven para monitoreo operativo inmediato, no como histórico. Los errores `5xx` concretos se consultan en los logs (`context: "ExceptionFilter"`) con su `requestId`.
- **Cobertura de pruebas:** 17 pruebas unitarias en `src/common/observability/` y el bloque *Monitoreo* de `test/seguridad.e2e-spec.ts` (`401`/`403`/`200` y forma de la respuesta); ver `evidencias/backend-seguridad-e2e.txt`.

### 3.3 Script Continuo de Monitoreo (`scripts/monitor-health.sh`) — **fuera de alcance de v1.0.0**
No existe en `bibliotk-infra/scripts/` y no forma parte de la versión `v1.0.0`; queda como trabajo posterior en `bibliotk-infra#6` (abierta, asignada a `EGuereca`). Diseño propuesto, programable vía `cron` cada 5 minutos o `systemd timer`:
1. Verifica que los 5 contenedores críticos estén en estado `healthy`.
2. Consulta `https://biblio-tk.duckdns.org/api/health` esperando HTTP `200`.
3. Comprueba días restantes del certificado TLS Let's Encrypt (alerta preventiva si `< 15 días`).
4. Verifica espacio disponible en disco (`/` y volumen de respaldos `./backups/`, alerta si uso `>= 85%`).

---

## 4. Comandos Operativos de Diagnóstico en VPS

```bash
# Ver estado y healthchecks de todos los contenedores de producción
docker compose --env-file .env.prod -f docker-compose.prod.yml ps

# Inspeccionar logs recientes del backend y Nginx (últimas 100 líneas)
docker compose --env-file .env.prod -f docker-compose.prod.yml logs --tail=100 backend nginx

# Monitorear errores HTTP en tiempo real
docker logs -f bibliotk-nginx-prod | grep -E '"status":(4|5)[0-9]{2}'

# Verificar estado del servicio de respaldos automáticos
docker logs --tail=50 bibliotk-db-backup-prod
```

---

## 5. Evidencias

- **Verificado en vivo:** Respuesta `200 OK` de `https://biblio-tk.duckdns.org/api/health` confirmando salud de API y PostgreSQL (`evidencias/produccion-https-check.txt`).
- **`backend#87` desplegado en producción:** las respuestas de `https://biblio-tk.duckdns.org/api/...` ya traen `X-Request-Id` y `GET /api/health/metrics` sin token responde `401`. La salida autenticada se tomó en local sobre el mismo commit (`e967dc6`) con el `ADMIN` del seed, junto con el `403` para `LECTOR` y una muestra de logs JSON por línea: [`produccion-monitoreo-metrics.txt`](./evidencias/produccion-monitoreo-metrics.txt). No se usan credenciales reales de producción para generar evidencias.
- **Pruebas:** protección y contenido de `/health/metrics` en `evidencias/backend-seguridad-e2e.txt`.
- **`scripts/monitor-health.sh`:** fuera de alcance de `v1.0.0` (ver 3.3 y `bibliotk-infra#6`).
- **Bitácora de Auditoría** (`auditoria-logs`) en el panel administrativo:

  ![Bitácora de auditoría en el panel ADMIN](./evidencias/capturas/ui-auditoria-logs.png)

---

## 6. Referencias

- Documento anterior: [10 — Despliegue en Producción / Entorno Final](./10-despliegue-produccion.md)
- Siguiente documento: [12 — Manual de Usuario](./12-manual-usuario.md)

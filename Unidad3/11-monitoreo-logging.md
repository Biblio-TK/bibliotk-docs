# Monitoreo y Logging — Biblio-TK v1.0.0

Este documento describe la arquitectura de **logging, auditoría y monitoreo** diseñada para **Biblio-TK** en producción (`https://biblio-tk.duckdns.org`), cubriendo el registro de **accesos, errores y métricas operativas** sin sobrecargar los recursos de la VPS.

---

## 1. Arquitectura de Observabilidad

```mermaid
flowchart LR
  NGX["Nginx Reverse Proxy (log_format json_combined)"] --> DKR["Docker json-file (max-size 10m x 3)"]
  API["NestJS API (HttpLoggingInterceptor + HttpExceptionFilter)"] --> DKR
  API --> MTR["MetricsService (Memoria: 2xx/4xx/5xx, latencia p95, errores)"]
  API --> AUD[("PostgreSQL: logs_sistema (Bitacora Forense)")]
  HC["Docker Healthchecks + scripts/monitor-health.sh"] -->|"/api/health + TLS + Disco"| ALT["Bitacora Operativa / Alertas Cron"]
  ADM["Administrador"] -->|"GET /api/health/metrics (JWT + ADMIN)"| API
  ADM -->|"GET /api/auditoria/logs"| AUD
```

---

## 2. Pilares Implementados y Diseño Objetivo

### 2.1 Logging de Accesos y Errores en Aplicación (NestJS)
Para garantizar trazabilidad estructurada en producción (`NODE_ENV=production`):
- **Logger nativo NestJS en servicios críticos:** Ya activo en `IsbnMetadataProvider`, `RecaptchaService`, `MultasService`, `StorageService`, `MailService`, `DatabaseSeeder` y `MfaReset`.
- **Interceptor Global de Accesos (`HttpLoggingInterceptor` — diseño objetivo):**
  - Registra cada solicitud HTTP entrante en formato JSON de una línea hacia `stdout`:
    ```json
    {"timestamp":"2026-12-08T14:00:00.123Z","level":"info","type":"http_access","requestId":"a1b2c3d4","method":"POST","path":"/prestamos","statusCode":201,"durationMs":42,"ip":"187.x.x.x","userId":"uuid-operador"}
    ```
  - Propaga la cabecera `X-Request-Id` para correlacionar peticiones entre Nginx, NestJS y el cliente.
- **Filtro Global de Excepciones (`HttpExceptionFilter` — diseño objetivo):**
  - Preserva el contrato HTTP estándar de NestJS y emite registros JSON (`type: "http_error"`) diferenciando nivel `warn` (`4xx`) y `error` (`5xx`).
  - Sanitiza explícitamente campos sensibles (`password`, `token`, `codigo`, `Authorization`, `X-MFA-Proof`) para evitar fuga de credenciales en logs.

### 2.2 Logging Estructurado en Nginx (`nginx/prod.conf`)
Nginx registra accesos y errores hacia `stdout`/`stderr` usando el formato estructurado `json_combined`:
- Campos clave: `time_iso8601`, `remote_addr` (IP real del cliente reconstruida mediante `real_ip_header X-Forwarded-For`), `request_method`, `request_uri`, `status`, `body_bytes_sent`, `request_time`, `upstream_response_time` y `http_user_agent`.
- Los límites de tasa (*rate limiting*) emiten advertencias automáticas (`limit_req_log_level warn`) al superar umbrales en `/api/auth/login` o `/api/catalogo`.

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
- **Docker Healthchecks (`docker-compose.prod.yml` y `docker-compose.yml` — `bibliotk-infra#6`):**
  - `db`: `pg_isready` cada `10s`.
  - `minio`: `curl -sf http://127.0.0.1:9000/minio/health/live` cada `10s`.
  - `backend`: `fetch('http://127.0.0.1:3000/health')` cada `15s`.
  - `frontend`: `wget -qO- http://127.0.0.1:80/manifest.webmanifest` cada `15s`.
  - `nginx`: `curl -sfk https://127.0.0.1:443/manifest.webmanifest` cada `15s`.

### 3.2 Endpoint de Métricas Operativas (`GET /health/metrics` — Diseño Objetivo)
Protegido con `@Roles('ADMIN')` bajo los guards globales `JwtAuthGuard` y `RolesGuard`, devuelve métricas en tiempo real de `MetricsService`:
- **Proceso y Sistema:** `uptimeSeconds`, versión de Node.js, uso de memoria (`rss`, `heapUsed`, `heapTotal`).
- **Base de Datos:** estado (`up`/`down`) y latencia de ping en milisegundos (`dbLatencyMs`).
- **Tráfico HTTP:** total de solicitudes procesadas, distribución por clase de estado (`2xx`, `3xx`, `4xx`, `5xx`), latencia promedio y percentil `p95` (`latencyAvgMs`, `latencyP95Ms`).
- **Errores Recientes:** últimos 20 errores (`5xx` y excepciones relevantes) con timestamp, ruta, código y `requestId` (sin secretos).

### 3.3 Script Continuo de Monitoreo (`scripts/monitor-health.sh` — `bibliotk-infra#6`)
Script ligero programable vía `cron` cada 5 minutos o `systemd timer`:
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

## 5. Evidencias y Pendientes

- **Verificado en vivo:** Respuesta `200 OK` de `https://biblio-tk.duckdns.org/api/health` confirmando salud de API y PostgreSQL (`evidencias/produccion-https-check.txt`).
- `[PENDIENTE EVIDENCIA]`: Salida real de `GET /api/health/metrics` autenticado como `ADMIN`, muestra de logs JSON de `backend`/`nginx` en VPS y ejecución de `scripts/monitor-health.sh` tras cerrar `bibliotk-infra#6`.
- `[PENDIENTE EVIDENCIA]`: Captura de pantalla de la vista de **Bitácora de Auditoría** (`auditoria-logs`) en el panel administrativo (`evidencias/captura-auditoria-logs.png`).

---

## 6. Referencias

- Documento anterior: [10 — Despliegue en Producción / Entorno Final](./10-despliegue-produccion.md)
- Siguiente documento: [12 — Manual de Usuario](./12-manual-usuario.md)

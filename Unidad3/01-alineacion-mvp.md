# 01 — Alineación con Alcances, Limitaciones y MVP

Este documento contrasta lo comprometido en la [Unidad 1](../Unidad1.md) (alcances §4, limitaciones §5, MVP §6, requerimientos §7 y §8) con lo implementado en los repositorios `bibliotk-backend`, `bibliotk-frontend` y `bibliotk-infra` (rama `develop`, 8 de diciembre de 2026).

**Simbología:** ✅ Implementado · 🟡 Implementado con pendiente menor · ⛔ Fuera de alcance por decisión documentada.

---

## 1. Núcleo del MVP (prioridades 1 a 5)

| Prioridad | Funcionalidad comprometida | Estado | Evidencia principal |
| :---: | :--- | :---: | :--- |
| 1 | Inventario automatizado por ISBN | ✅ | `backend#2`, `backend#53` (proveedores Google Books, OpenLibrary y Crossref), `backend#82` (portadas guardadas en MinIO), `frontend#3`, `frontend#35` |
| 2 | Identificación única de usuario (registro, aprobación y credencial QR) | ✅ | `backend#5`, `backend#8`, `backend#43`, `frontend#5`, `frontend#36`, `frontend#45` |
| 3 | Ciclo de préstamo y devolución en mostrador | ✅ | `backend#9`, `backend#34`, `frontend#13`, `frontend#37` |
| 4 | Resiliencia operativa (modo offline) | ✅ | `backend#39` (`SyncOfflineModule`), `frontend#40`, `frontend#43` (service worker), `frontend#127` (restauración del modo offline del mostrador) |
| 5 | Catálogo de disponibilidad | ✅ | `backend#19`, `backend#20` (índices `pg_trgm`), `frontend#15`, `frontend#41`, `frontend#105` |

> Las referencias `repo#N` son Pull Requests fusionados en la organización [Biblio-TK](https://github.com/Biblio-TK).

---

## 2. Requerimientos funcionales

| RF | Descripción resumida | Estado | Dónde está implementado |
| :---: | :--- | :---: | :--- |
| RF-01 | Solicitud pública de registro | ✅ | `POST /usuarios/solicitud` con reCAPTCHA y consentimiento (`backend#50`, `frontend#45`, `frontend#61`) |
| RF-02 | Panel para aprobar o rechazar solicitudes | ✅ | Dictamen en `frontend/features/usuarios` (`frontend#36`), `PATCH /usuarios/:id/dictaminar` |
| RF-03 | Credencial virtual con foto y QR | ✅ | `credenciales_qr` (`V1`), `/lector/credencial` (`frontend#8`), fotos en MinIO (`backend#43`, `frontend#72`) |
| RF-04 | Captura por escaneo de ISBN | ✅ | `barcode-scanner-modal` (`frontend#35`, `frontend#103`) |
| RF-05 | Autocompletado desde bases públicas | ✅ | `IsbnMetadataProvider` multi-proveedor (`backend#53`) |
| RF-06 | Detalles administrativos (compra / donación) | ✅ | Tipo de adquisición (`COMPRA` / `DONACION`) en `books.schema.ts`, costo estimado por libro (`backend#72`, `V6`) |
| RF-07 | Captura 100 % manual | ✅ | Alta manual en catalogación (`frontend#3`, `frontend#106`) |
| RF-08 | Préstamo vinculando QR + ISBN | ✅ | Mostrador de circulación (`frontend#13`, `frontend#37`) |
| RF-09 | Devolución manual con inspección física | ✅ | Devolución con estado del ejemplar y multa por daño (`backend#9`, `backend#37`) |
| RF-10 | Panel del lector con pendientes e historial | ✅ | `GET /prestamos/mis-prestamos` y dashboard del lector (`frontend#32`) |
| RF-11 | Catálogo público por título o autor | ✅ | `catalogo.controller.ts` (`backend#19`) |
| RF-12 | Disponibilidad, portada y ubicación topográfica | ✅ | Detalle de libro con pasillo y estante (`frontend#14`, `backend#72` ubicaciones por ejemplar) |
| RF-13 | Recomendaciones básicas por autor o género | ✅ | `GET /catalogo/libros/:id/recomendaciones`, `GET /catalogo/recomendaciones/mias` (consultas SQL, sin IA — RNF-07) |
| RF-14 | Cálculo automático de multas por retraso | ✅ | `multas.service.ts` (`backend#17`, corrección de doble cargo en `backend#34`) |
| RF-15 | Panel de adeudos y daños | ✅ | `frontend#34` (panel de multas) |
| RF-16 | Pago en efectivo y condonación | ✅ | Endpoints de multas con MFA *step-up* (`backend#57`) |
| RF-17 | Bitácora de acciones críticas | ✅ | `logs_sistema`, `AuditoriaService` (`backend#17`, `backend#36`), consola en `/admin` (`frontend#44`) |
| RF-18 | Guardado local ante caída de red | ✅ | Cola `IndexedDB` (`frontend#40`, `frontend#127`) |
| RF-19 | Panel de sincronización | ✅ | `sync-panel` del mostrador (`frontend#40`, `frontend#127`) |
| RF-20 | Sincronización automática o forzada | ✅ | `POST /sync/batch` idempotente por `idTransaccionLocal` (`backend#39`) |
| RF-21 | MFA TOTP para personal | ✅ | `backend#57`, `frontend#74`, `frontend#76` |
| RF-22 | *Step-up* MFA en acciones delicadas | ✅ | 14 endpoints con `@RequireMfa()`, interceptor y diálogo global (`frontend#75`, `frontend#104`) |
| RF-23 | Auditoría de eventos MFA | ✅ | Eventos MFA en `logs_sistema` (`backend#57`, `backend#81`) |

---

## 3. Requerimientos no funcionales y limitaciones respetadas

| RNF | Compromiso | Estado | Evidencia |
| :---: | :--- | :---: | :--- |
| RNF-01 | Dos portales (administrativo y autogestión) | ✅ | Rutas `/admin*`, `/bibliotecario*` y `/lector*` con `roleGuard` |
| RNF-02 | Empaquetado en Docker | ✅ | `docker-compose.yml`, `docker-compose.prod.yml`, imágenes en GHCR (`infra#12`, `backend#62`, `frontend#83`) |
| RNF-03 | Portal lector responsivo | ✅ | Menú hamburguesa y barra inferior móvil (`frontend#39`, `frontend#112`) |
| RNF-04 | Continuidad de préstamos sin red | ✅ | Ver RF-18 a RF-20 |
| RNF-05 | Sin pasarela de pago | ⛔ (respetado) | Las multas solo registran pagos en efectivo |
| RNF-06 | Sin buzones de autodevolución | ⛔ (respetado) | La devolución exige operador; el autopréstamo requiere autorización del bibliotecario (`backend#73`) |
| RNF-07 | Recomendaciones sin IA | ⛔ (respetado) | Consultas relacionales en `catalogo.service.ts` |
| RNF-08 | Sin validación con RENAPO | ⛔ (respetado) | La identidad la valida el personal en el dictamen |
| RNF-09 | Sin control de seguridad física | ⛔ (respetado) | No hay integración con alarmas o torniquetes |
| RNF-10 | Secretos TOTP cifrados y anti-reutilización | ✅ | `mfa-crypto.util.ts` (AES-256-GCM), `MFA_MAX_ATTEMPTS`, `MFA_LOCK_MINUTES` |

---

## 4. Funcionalidad agregada fuera del MVP original

Durante los sprints se incorporaron mejoras que no estaban en la Unidad 1 y que no contradicen sus limitaciones:

- **Autopréstamo con autorización obligatoria** del bibliotecario (`backend#73`, `infra#22` `V7`, `frontend#111`).
- **Regla de una renovación** dentro de los 3 días previos al vencimiento (`backend#74`, `infra#23` `V8`, `frontend#110`).
- **Recuperación de contraseña por correo** con SMTP (`backend#83`, `infra#25` `V9`, `frontend#126`).
- **Detección de sesión expirada** y guards por rol leyendo el JWT (`frontend#128`).
- **Modo oscuro** en los paneles (`frontend#73`).

## 5. Pendientes abiertos que afectan el alcance

| Issue | Descripción | Impacto en el MVP |
| :--- | :--- | :--- |
| `frontend#121` | Portada externa en la vista previa del alta | Bajo: el alta funciona y la portada se guarda en MinIO |
| `frontend#122` | Validación de topes de parámetros globales en el formulario | Bajo: el backend ya rechaza valores fuera de rango (`backend#80`) |
| `frontend#123` | Contraste de inputs en modo noche (configuración) | Visual |
| `bibliotk-infra#6` | Healthchecks y monitoreo continuo | Operativo (Unidad 4) |

---

Siguiente documento: [02 — Fidelidad UI/UX respecto al prototipo](./02-ui-ux-vs-prototipo.md)

# 08 — Metodología Scrum y Análisis de Riesgos por Sprint

Cubre el rubro *Revisión del uso de la Metodología y Análisis de Riesgos por Sprint*. Parte del marco definido en la [Unidad 1 §9–§12](../Unidad1.md#9-análisis-de-riesgos) y lo contrasta con lo que ocurrió en cada sprint, usando como evidencia los **127 Pull Requests fusionados** en los tres repositorios de código (fecha de fusión → sprint).

---

## 1. Marco Scrum aplicado

### 1.1 Roles

| Rol | Integrante | Responsabilidad ejercida (evidencia) |
| :--- | :--- | :--- |
| *Product Owner* | José Enrique Güereca Muñoz (`EGuereca`) | Prioriza el backlog, define criterios de aceptación; lidera infraestructura, seguridad y CI/CD (43 PRs) |
| *Scrum Master* | Jesús Manuel De La Rosa Guillén (`LGSUSDLR`) | Organiza el backlog en issues por integrante y coordina dependencias entre repositorios (24 PRs) |
| *Development Team* | Iker Jesús Flores Luna (`IKER1208`) | Backend: libros, préstamos, multas, autopréstamo, MFA (25 PRs) |
| *Development Team* | Jesús Emilio Olvera Cortinas (`KoeEmilio`) | Frontend: usuarios, offline, PWA, administración (20 PRs) |
| *Development Team* | David Jonatan Castañeda Valenzuela (`Davidjonatan`) | Frontend: catálogo, catalogación, UI y accesibilidad (15 PRs) |

### 1.2 Artefactos

| Artefacto | Dónde vive |
| :--- | :--- |
| *Product Backlog* | Issues de GitHub en los cuatro repositorios (113 issues en código; 101 cerrados) |
| *Sprint Backlog* | Issues asignados por integrante con dependencias explícitas (`Depende de` / `Desbloquea`) |
| Incremento | PR fusionado en `develop`, desplegado automáticamente al VPS desde el Sprint 7 |
| Definición de Terminado | Sección 1.4 |

### 1.3 Eventos

| Evento | Cadencia definida | Salida esperada |
| :--- | :--- | :--- |
| *Sprint Planning* | Inicio de cada sprint | Issues creados y asignados con criterios de aceptación |
| *Daily Scrum* | Diario (15 min) | Bloqueos y dependencias entre front, back e infra |
| *Sprint Review* | Fin de cada sprint | Demo del incremento en `develop` / producción |
| *Retrospectiva* | Fin de cada sprint | Acciones de mejora (sección 3, "Lecciones") |

**Registro de ceremonias** — completar con las fechas reales y adjuntar minutas o capturas en `evidencias/ceremonias/`:

| Sprint | Planning | Review | Retrospectiva | Asistentes |
| :---: | :---: | :---: | :---: | :--- |
| 1 – 7 | | | | |

### 1.4 Definición de Terminado (DoD)

Un elemento del backlog está **terminado** cuando:

1. Existe un issue con criterios de aceptación y todos están marcados.
2. El código está en una rama con prefijo de tipo y commits *Conventional Commits* (Commitlint).
3. `npm run lint`, `npm run build` y las pruebas unitarias pasan en local y en CI.
4. Hay pruebas nuevas o actualizadas para la lógica modificada (unitarias; E2E si toca autenticación, autorización o flujos de negocio).
5. Si cambió la API: `openapi.json` regenerado y cliente del frontend regenerado con `npm run generate:api`.
6. Si cambió el esquema: nueva migración Flyway `Vn` (nunca se edita una existente) y diccionario de datos actualizado.
7. El PR usa la plantilla, cierra su issue (`Closes #N`) y tiene la aprobación de un *code owner* (PO o SM) con las conversaciones resueltas.
8. El incremento está fusionado en `develop` y desplegado sin errores en el VPS.

---

## 2. Escala de riesgo

Misma escala que la Unidad 1: **P** (probabilidad 1–5) × **I** (impacto 1–5). 🟢 1–6 · 🟡 8–10 · 🟠 12–16 · 🔴 20–25. **Estado:** *Materializado* (ocurrió), *Mitigado* (control implementado), *Vigilado* (sigue abierto).

Los IDs `R1`–`R12` son los de la [matriz de la Unidad 1](../Unidad1.md#matriz-de-riesgos); `RS-n` son riesgos nuevos detectados durante los sprints.

---

## 3. Sprints: plan, resultado y riesgos

### Sprints 1 a 3 — Infraestructura, Inventario e Identificación (1–27 oct)

**Plan:** entorno base (S1), alta de libros por ISBN (S2), registro y credencial QR (S3).
**Resultado real:** 1 PR fusionado (`backend#1`, prueba de CI, 19 oct). Se crearon los repositorios, la organización y la base de `main`, pero el desarrollo funcional se desplazó al Sprint 4.

| ID | Riesgo | P | I | P×I | Mitigación | Estado |
| :---: | :--- | :-: | :-: | :-: | :--- | :--- |
| RS-1 | Arranque tardío y desfase del cronograma | 5 | 4 | 🔴 20 | Replanificar: concentrar MVP 1 y 2 en el Sprint 4 y trabajar front y back en paralelo | Materializado |
| R9 | Fallas de configuración Docker en entornos locales | 2 | 4 | 🟡 8 | `docker-compose.yml` único en `bibliotk-infra` con `.env.example` | Mitigado (`infra#10`) |
| R1 | Dependencia de APIs externas de ISBN | 4 | 4 | 🟠 16 | Captura manual como respaldo (RF-07) | Vigilado |

**Lecciones:** dividir cada épica en issues pequeños asignados por persona desde el *planning*; sin issues concretos no hubo avance medible.

### Sprint 4 — Préstamos y Devoluciones (28 oct – 5 nov)

**Resultado real:** 7 PRs. Se cubrió lo atrasado de S2 y S3: escaneo ISBN (`backend#2`), login (`backend#3`, `frontend#1`), usuarios y credencial QR (`backend#5`), catálogo e inventario (`frontend#3`).

| ID | Riesgo | P | I | P×I | Mitigación | Estado |
| :---: | :--- | :-: | :-: | :-: | :--- | :--- |
| RS-1 | Desfase del cronograma | 4 | 4 | 🟠 16 | Recorrer Préstamos al Sprint 5 | Materializado |
| RS-2 | Esquema de BD distinto al diccionario de datos | 3 | 3 | 🟡 9 | Revisar entidades contra el diccionario antes de fusionar | Materializado → corregido en `backend#6` |
| R4 | Cuentas falsas sin verificación de identidad | 3 | 4 | 🟠 12 | Aprobación manual por el personal y fotografía obligatoria | Mitigado (`backend#5`) |

**Lecciones:** acordar el contrato de datos (diccionario) antes de programar las pantallas.

### Sprint 5 — Modo Offline (6 – 14 nov)

**Resultado real:** 6 PRs. Se entregó el módulo de préstamos y devoluciones (`backend#9`), padrón y carnets (`frontend#5`, `backend#8`) y la landing (`frontend#4`). El modo offline se movió al Sprint 6.

| ID | Riesgo | P | I | P×I | Mitigación | Estado |
| :---: | :--- | :-: | :-: | :-: | :--- | :--- |
| RS-3 | Errores en reglas de préstamo (vencimientos, multas) | 3 | 4 | 🟠 12 | Pruebas unitarias de `PrestamosService` | Materializado en S6 → `backend#34` |
| RS-4 | Front y back desalineados por URLs y modelos escritos a mano | 3 | 3 | 🟡 9 | Generar cliente desde OpenAPI | Mitigado (`backend#42`, `backend#61`) |
| RS-5 | Conflictos por ramas sin convención | 3 | 2 | 🟢 6 | Convención de ramas por tipo | Mitigado en S7 |

**Lecciones:** la lógica de negocio crítica (multas, fechas) necesita pruebas antes de fusionarse.

### Sprint 6 — Catálogo Público de Disponibilidad (15 – 30 nov)

**Resultado real:** 27 PRs. Catálogo público con índices `pg_trgm` (`backend#19`, `backend#20`, `infra#1`), detalle con ubicación (`frontend#14`), mostrador (`frontend#13`), multas y bitácora (`backend#17`), **modo offline** (`backend#39`, `frontend#40`) y portal del lector (`frontend#32`).

| ID | Riesgo | P | I | P×I | Mitigación | Estado |
| :---: | :--- | :-: | :-: | :-: | :--- | :--- |
| R3 | Conflictos o duplicados al sincronizar offline | 3 | 4 | 🟠 12 | Lote idempotente por `idTransaccionLocal`; estados `DUPLICADO_OMITIDO` y `CONFLICTO` | Mitigado (`backend#39`) |
| R12 | Vulnerabilidad o fuga de datos | 3 | 5 | 🟠 15 | Proteger endpoints y tomar el operador del token | Materializado → `backend#32`, `backend#33` |
| RS-3 | Doble multa por retraso y concurrencia en préstamos | 3 | 4 | 🟠 12 | Corrección con transacción y pruebas | Materializado → `backend#34` |
| R11 | Saturación de `IndexedDB` | 2 | 3 | 🟢 6 | Las operaciones se eliminan de la cola local al sincronizarse | Vigilado |

**Lecciones:** revisar autorización en cada endpoint nuevo; dos fallos de seguridad llegaron a `develop` y se corrigieron en el mismo sprint.

### Sprint 7 — Gestión Administrativa y Cierre (1 – 6 dic)

**Resultado real:** 53 PRs. PWA con service worker (`frontend#43`); producción con HTTPS, cabeceras y *rate limit* (`infra#9`), redes segmentadas (`infra#12`) y respaldos (`infra#11`); *hardening* con Helmet (`backend#44`); MFA TOTP con *step-up* (`backend#57`, `frontend#74`–`#76`); reCAPTCHA (`backend#50`); CI/CD a GHCR y VPS (`backend#62`, `frontend#83`, `infra#17`, `infra#18`).

| ID | Riesgo | P | I | P×I | Mitigación | Estado |
| :---: | :--- | :-: | :-: | :-: | :--- | :--- |
| R12 | Robo de credenciales del personal | 2 | 5 | 🟡 10 | MFA TOTP obligatorio y *step-up* en acciones sensibles | Mitigado (`backend#57`) |
| RS-6 | Registros automatizados (bots) en la solicitud pública | 3 | 3 | 🟡 9 | Google reCAPTCHA validado en servidor | Mitigado (`backend#50`) |
| R8 / R9 | Caída del servidor o pérdida de datos | 2 | 5 | 🟡 10 | Respaldos automáticos de PostgreSQL y `GET /health` | Mitigado (`infra#11`, `backend#35`); métricas en `/health/metrics` (`backend#87`); script de monitoreo continuo fuera de `v1.0.0` (`infra#6`) |
| RS-7 | Fallas de despliegue por arquitectura de la imagen | 3 | 3 | 🟡 9 | Compilar `linux/amd64` en runner x64 | Materializado → `backend#63`, `backend#64` |

**Lecciones:** automatizar el despliegue antes del cierre; la arquitectura de la imagen Docker requirió varios PRs de corrección.

### Cierre y estabilización (7 – 8 dic)

**Resultado real:** 33 PRs fuera del cronograma original. Autopréstamo con autorización (`backend#73`, `infra#22`), regla de 1 renovación (`backend#74`, `infra#23`), recuperación de contraseña por correo (`backend#83`, `infra#25`, `frontend#126`), autorización global por defecto (`backend#84`), sesión expirada y guards por JWT (`frontend#128`), restauración del modo offline (`frontend#127`).

| ID | Riesgo | P | I | P×I | Mitigación | Estado |
| :---: | :--- | :-: | :-: | :-: | :--- | :--- |
| R5 | Sustracción de libros en autopréstamo | 4 | 5 | 🔴 20 | El quiosco genera una solicitud que el bibliotecario autoriza | Mitigado (`backend#73`) |
| RS-8 | Regresiones por muchos cambios de último momento | 4 | 4 | 🟠 16 | CI obligatorio; pruebas unitarias y E2E | Materializado → modo offline roto y restaurado en `frontend#127` |
| RS-9 | Personal sin acceso por pérdida de contraseña o del autenticador | 3 | 4 | 🟠 12 | Recuperación por correo y reinicio administrativo de MFA | Mitigado (`backend#83`, `backend#81`) |
| RS-10 | Sesiones vencidas o roles alterados en el cliente | 3 | 3 | 🟡 9 | Validar `exp` del JWT y tomar el rol del token | Mitigado (`frontend#128`) |

**Lecciones:** congelar funcionalidades unos días antes de la entrega y dedicarlos a pruebas de regresión.

---

## 4. Evolución del avance

| Periodo | Sprint planeado | PRs fusionados |
| :--- | :--- | :---: |
| 1 – 27 oct | S1 – S3 | 1 |
| 28 oct – 5 nov | S4 | 7 |
| 6 – 14 nov | S5 | 6 |
| 15 – 30 nov | S6 | 27 |
| 1 – 6 dic | S7 | 53 |
| 7 – 8 dic | Cierre | 33 |

El ritmo se aceleró a partir del Sprint 6. El riesgo de desfase (RS-1) fue el más relevante del proyecto: se absorbió reordenando épicas y trabajando en paralelo, sin recortar el MVP (ver [01 — Alineación con el MVP](./01-alineacion-mvp.md)).

---

Documento anterior: [07 — Git y políticas de PR](./07-git-y-politicas-pr.md) · Volver al [índice de la Unidad 3](./README.md)

# Unidad 3 — Entrega del Proyecto: Implementación, Seguridad y Gestión

Esta unidad documenta la **implementación** de Biblio-TK frente a los criterios específicos de la rúbrica de la Unidad 3: alineación con el MVP, fidelidad UI/UX, frontend, backend, integración, base de datos, control de versiones, políticas de Pull Request, patrones de diseño, autenticación, multisesiones, recuperación de contraseñas, rutas seguras, principios de seguridad, documentación técnica y metodología con análisis de riesgos por sprint.

> Las pruebas, CI/CD, liberación, despliegue, monitoreo y manual de usuario están en la [Unidad 4](../Unidad4/README.md).

---

## Índice por criterio de la rúbrica

| Criterio de la rúbrica | Documento |
| :--- | :--- |
| Alineación con Alcances, Limitaciones y MVP | [01 — Alineación con el MVP](./01-alineacion-mvp.md) |
| Fidelidad UI/UX respecto a Maquetado y Prototipo | [02 — UI/UX vs prototipo](./02-ui-ux-vs-prototipo.md) |
| Implementación Frontend | [03 — Arquitectura §1](./03-arquitectura-front-back-bd.md#1-frontend-bibliotk-frontend) |
| Implementación Backend | [03 — Arquitectura §2](./03-arquitectura-front-back-bd.md#2-backend-bibliotk-backend) |
| Integración Frontend-Backend | [03 — Arquitectura §3](./03-arquitectura-front-back-bd.md#3-integración-frontend--backend) |
| Base de Datos | [03 — Arquitectura §4](./03-arquitectura-front-back-bd.md#4-base-de-datos-bibliotk-infradatabasemigrations) y [Diccionario de Datos](../diccionarioDatos.md) |
| Uso de Patrones de Diseño | [04 — Patrones de diseño](./04-patrones-diseno.md) |
| Autenticación de Usuario | [05 — Autenticación §1](./05-autenticacion-sesiones-recuperacion.md#1-autenticación-de-usuario) |
| Manejo de Multisesiones | [05 — Autenticación §2](./05-autenticacion-sesiones-recuperacion.md#2-manejo-de-multisesiones) |
| Recuperación de Contraseñas | [05 — Autenticación §3](./05-autenticacion-sesiones-recuperacion.md#3-recuperación-de-contraseña) |
| Manejo de Rutas Seguras en el Backend | [06 — Seguridad §1](./06-seguridad-rutas-owasp.md#1-rutas-seguras-política-secure-by-default) |
| Principios de Seguridad y Buenas Prácticas | [06 — Seguridad §2](./06-seguridad-rutas-owasp.md#2-principios-de-seguridad-aplicados-owasp-top-10) |
| Control de Versiones y Flujo de Trabajo | [07 — Git §1–§2](./07-git-y-politicas-pr.md) |
| Aplicación de Políticas de Pull Request | [07 — Git §3–§4](./07-git-y-politicas-pr.md#3-políticas-de-pull-request) |
| Repositorio y documentación técnica final | README de cada repositorio: [backend](https://github.com/Biblio-TK/bibliotk-backend#readme), [frontend](https://github.com/Biblio-TK/bibliotk-frontend#readme), [infra](https://github.com/Biblio-TK/bibliotk-infra#readme) |
| Metodología y Análisis de Riesgos por Sprint | [08 — Metodología y riesgos por sprint](./08-metodologia-y-riesgos-por-sprint.md) |

---

## Trabajo en curso que actualiza esta unidad

| Issue | Tema | Documento que se actualiza al cerrarlo |
| :--- | :--- | :--- |
| [`bibliotk-backend#85`](https://github.com/Biblio-TK/bibliotk-backend/issues/85), [`bibliotk-frontend#129`](https://github.com/Biblio-TK/bibliotk-frontend/issues/129) | Multisesiones: listado y cierre remoto | 05 §2 |
| [`bibliotk-backend#86`](https://github.com/Biblio-TK/bibliotk-backend/issues/86), [`bibliotk-frontend#130`](https://github.com/Biblio-TK/bibliotk-frontend/issues/130) | Recuperación por pregunta secreta | 05 §3 |
| [`bibliotk-infra#26`](https://github.com/Biblio-TK/bibliotk-infra/issues/26) | Migraciones `V10` y `V11` | 03 §4 y Diccionario de Datos |
| [`bibliotk-docs#2`](https://github.com/Biblio-TK/bibliotk-docs/issues/2) | Aprobación obligatoria en PRs y CODEOWNERS | 07 §3 |
| [`bibliotk-backend#88`](https://github.com/Biblio-TK/bibliotk-backend/issues/88), [`bibliotk-frontend#131`](https://github.com/Biblio-TK/bibliotk-frontend/issues/131) | README reproducibles | Este índice |

## Evidencias visuales

Las capturas van en [`evidencias/capturas/`](./evidencias/capturas/). La lista de capturas de UI está en [02 §4](./02-ui-ux-vs-prototipo.md#4-capturas-comparativas); además: `ruleset.png` (07) y minutas de ceremonias en `evidencias/ceremonias/` (08).

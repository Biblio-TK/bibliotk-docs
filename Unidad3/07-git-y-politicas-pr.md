# 07 — Control de Versiones, Flujo de Trabajo y Políticas de Pull Request

Cubre los rubros *Control de Versiones y Flujo de Trabajo* y *Aplicación de Políticas de Pull Request*. Actualiza lo descrito en la [Unidad 2](../Unidad2.md) con el flujo que el equipo usó en la práctica.

---

## 1. Repositorios

| Repositorio | Contenido | PRs fusionados* |
| :--- | :--- | :---: |
| [`bibliotk-frontend`](https://github.com/Biblio-TK/bibliotk-frontend) | Angular PWA | 67 |
| [`bibliotk-backend`](https://github.com/Biblio-TK/bibliotk-backend) | API NestJS | 45 |
| [`bibliotk-infra`](https://github.com/Biblio-TK/bibliotk-infra) | Docker, Nginx, migraciones Flyway, scripts de despliegue | 15 |
| [`bibliotk-docs`](https://github.com/Biblio-TK/bibliotk-docs) | Documentación por unidad | — |

\* Al 8 de diciembre de 2026: **127 PRs fusionados**, todos hacia `develop`.

**Aportes por integrante (PRs fusionados):** EGuereca 43 · IKER1208 25 · LGSUSDLR 24 · KoeEmilio 20 · Davidjonatan 15.

---

## 2. Flujo de trabajo real

```mermaid
gitGraph
  commit id: "main (estable)"
  branch develop
  checkout develop
  commit id: "base"
  branch feat/modulo
  checkout feat/modulo
  commit id: "feat: ..."
  commit id: "test: ..."
  checkout develop
  merge feat/modulo id: "PR + CI verde"
  branch fix/incidencia
  checkout fix/incidencia
  commit id: "fix: ..."
  checkout develop
  merge fix/incidencia id: "PR + CI verde "
  checkout main
  merge develop id: "release v1.0.0"
```

1. **Issue primero:** cada tarea nace como issue con contexto, alcance, criterios de aceptación y dependencias, asignado a un integrante.
2. **Rama desde `develop`** con prefijo por tipo: `feat/` (68 PRs), `fix/` (25), `feature/` (10), `ci/` (7), `style/`, `chore/`. Hasta el 30 de noviembre (Sprint 6) se fusionaron 13 PRs desde ramas sin prefijo de tipo (`emi`, `dev/…`); desde el Sprint 7 todas las ramas usan prefijo por tipo.
3. **Commits convencionales** validados por Husky + Commitlint (`@commitlint/config-conventional`); `lint-staged` ejecuta ESLint y Prettier antes de cada commit.
4. **Pull Request hacia `develop`** con la plantilla del repositorio y `Closes #N` para cerrar el issue.
5. **CI obligatorio** (`CI Develop`): `npm ci` → `lint` → `build` → `test`; en infra, `docker compose config`, `nginx -t` y `flyway migrate` contra PostgreSQL limpio.
6. **Fusión y despliegue:** al fusionar en `develop` se construye la imagen en GHCR y se despliega al VPS (`backend#62`, `frontend#83`, `infra#18`).
7. **Release:** `develop` → `main` por PR con etiqueta SemVer (ver [Unidad 4 — Proceso de Liberación](../Unidad4/09-proceso-release.md)).

**Cumplimiento medido:** 119 de 127 títulos de PR siguen *Conventional Commits* (94 %); los 8 restantes no tienen prefijo de tipo (por ejemplo `Feat/portal lector` o `Emi`).

---

## 3. Políticas de Pull Request

| Política | Estado | Detalle |
| :--- | :---: | :--- |
| Plantilla de PR | ✅ | `.github/pull_request_template.md` en los tres repos: descripción, tipo de cambio, checklist técnico del repositorio y sección *Vinculación y revisión* (issue con `Closes #N`, rama actualizada con `develop`, CI en verde, revisión solicitada y conversaciones resueltas; capturas en frontend) |
| Checklist de revisión | ✅ | Incluido en la plantilla |
| Protección de ramas principales | ✅ | Ruleset activo sobre `develop` (rama por defecto) y `main`, sin excepciones (*bypass*) para nadie: PR obligatorio, *status checks* de CI requeridos, sin *force push* y sin borrado |
| CI obligatorio antes de fusionar | ✅ | `required_status_checks` en el ruleset |
| Aprobación obligatoria | ✅ | `required_approving_review_count = 1` y `require_code_owner_review = true`: cada PR necesita la aprobación de un *code owner* |
| Aprobaciones vigentes | ✅ | `dismiss_stale_reviews_on_push = true`: si se suben cambios después de aprobar, hay que volver a aprobar |
| Conversaciones resueltas | ✅ | `required_review_thread_resolution = true`: no se fusiona con comentarios de revisión abiertos |
| *Code owners* | ✅ | `.github/CODEOWNERS` = `* @EGuereca @LGSUSDLR` en los tres repos: revisan el *Product Owner* y el *Scrum Master*; basta uno de los dos y, si uno es el autor, aprueba el otro |
| Resolución de conflictos documentada | ✅ | Ver sección 4 |

> **Hallazgo y corrección:** de los primeros 127 PRs fusionados solo 1 tenía una revisión registrada en GitHub, porque el ruleset pedía 0 aprobaciones y `CODEOWNERS` apuntaba a `@enrique`, un usuario inexistente. Desde el 8 de diciembre de 2026 (`bibliotk-docs#2`) el ruleset bloquea la fusión hasta que un *code owner* aprueba; por ejemplo, `bibliotk-infra#20` quedó en estado `REVIEW_REQUIRED`.

### 3.1 Quién revisa

| Rol Scrum | Usuario | Revisa |
| :--- | :--- | :--- |
| *Product Owner* | `@EGuereca` | Que el cambio cumpla los criterios de aceptación del issue y el alcance del MVP |
| *Scrum Master* | `@LGSUSDLR` | Que se respete la DoD: plantilla completa, CI en verde, pruebas, convención de ramas y commits |

El *Development Team* puede comentar y sugerir cambios en cualquier PR; la aprobación que desbloquea la fusión es la de un *code owner*.

---

## 4. Resolución de conflictos

1. Antes de abrir o actualizar el PR: `git fetch origin && git rebase origin/develop` (o `git merge origin/develop` si la rama ya es compartida).
2. Resolver cada archivo en conflicto conservando ambos cambios cuando aplique; **nunca** borrar trabajo de otro integrante sin hablarlo.
3. Archivos generados (`src/app/core/api/**`, `openapi.json`): no se resuelven a mano; se regeneran con `npm run openapi:generate` / `npm run generate:api` y se formatean con Prettier.
4. Migraciones Flyway: nunca se edita una migración ya fusionada; si dos ramas crean la misma versión `Vn`, la última en fusionarse se renombra a `Vn+1`.
5. Volver a correr `lint`, `build` y `test` localmente, hacer `push --force-with-lease` de la rama propia y pedir nueva revisión.
6. Si el conflicto toca lógica de otro módulo, el autor etiqueta al dueño del módulo en el PR antes de fusionar.

---

## 5. Evidencias

| Evidencia | Ubicación |
| :--- | :--- |
| Historial de PRs | Pestaña *Pull requests → Closed* de cada repo |
| Ruleset | *Settings → Rules → Rulesets* de cada repo (captura `evidencias/capturas/ruleset.png`) |
| Ejecuciones de CI | [Unidad 4 — `github-ci-runs.txt`](../Unidad4/evidencias/github-ci-runs.txt) |
| Hooks locales | `.husky/pre-commit`, `.husky/commit-msg`, `commitlint.config.js` |

---

Documento anterior: [06 — Seguridad](./06-seguridad-rutas-owasp.md) · Siguiente: [08 — Metodología y riesgos por sprint](./08-metodologia-y-riesgos-por-sprint.md)

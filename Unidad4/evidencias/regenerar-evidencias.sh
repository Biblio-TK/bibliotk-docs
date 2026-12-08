#!/usr/bin/env bash
# Regenera las evidencias de ejecución de Unidad 4 sobre origin/develop.
#
# Uso (desde la carpeta que contiene los cuatro repos):
#   bash bibliotk-docs/Unidad4/evidencias/regenerar-evidencias.sh
#
# Requisitos:
#   - Repos clonados como hermanos: bibliotk-backend, bibliotk-frontend, bibliotk-infra, bibliotk-docs.
#   - Sin cambios sin commitear que choquen con develop (los repos se ponen en origin/develop
#     en modo detached y al final vuelven a la rama en la que estaban).
#   - node_modules instalados en backend y frontend (npm ci) y PostgreSQL de bibliotk-infra
#     levantado y migrado (make up-db) para la suite E2E del backend.
#   - gh autenticado con acceso a la organización Biblio-TK.
#   - Las evidencias del frontend se toman de la corrida de CI sobre develop (ver abajo).
set -euo pipefail

# En Git Bash (Windows) `pwd -W` da C:/... para que git y node entiendan la ruta.
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && (pwd -W 2>/dev/null || pwd))"
EVID="$RAIZ/bibliotk-docs/Unidad4/evidencias"
TMP="$(mktemp -d)"
command -v cygpath > /dev/null && TMP="$(cygpath -m "$TMP")"
FECHA="$(date '+%Y-%m-%dT%H:%M:%S%z')"
export MSYS_NO_PATHCONV=1
export PYTHONIOENCODING=utf-8

# Quita colores ANSI: el carácter ESC real y el texto literal "^[[" que trae `gh run view --log`.
sin_ansi() { sed -e 's/\x1b\[[0-9;]*[A-Za-z]//g' -e 's/\^\[\[[0-9;]*[A-Za-z]//g' -e 's/[[:space:]]*$//'; }

declare -A RAMA_ORIGINAL
a_develop() {
  local repo="$1"
  git -C "$RAIZ/$repo" fetch -q origin
  RAMA_ORIGINAL[$repo]="$(git -C "$RAIZ/$repo" rev-parse --abbrev-ref HEAD)"
  git -C "$RAIZ/$repo" checkout -q --detach origin/develop
}
regresar() {
  for repo in "${!RAMA_ORIGINAL[@]}"; do
    git -C "$RAIZ/$repo" checkout -q "${RAMA_ORIGINAL[$repo]}" || true
  done
  rm -rf "$TMP"
}
trap regresar EXIT

encabezado() { # titulo repo comando
  printf '=== %s ===\nFecha: %s\nCommit: %s (origin/develop)\nComando: %s\nNode: %s\n---\n\n' \
    "$1" "$FECHA" "$(git -C "$RAIZ/$2" rev-parse --short HEAD)" "$3" "$(node -v)"
}

# Convierte la salida --json de Jest en un listado por suite y prueba.
formatear_jest() {
  python - "$1" <<'PY'
import json, sys
d = json.load(open(sys.argv[1], encoding="utf-8"))
for r in sorted(d["testResults"], key=lambda r: r["name"]):
    nombre = r["name"].replace("\\", "/").split("/test/")[-1]
    print(f"{'PASS' if r['status'] == 'passed' else 'FAIL'} test/{nombre}")
    actual = None
    for a in r["assertionResults"]:
        if a["ancestorTitles"] != actual:
            actual = a["ancestorTitles"]
            print("  " + " › ".join(actual))
        marca = "✓" if a["status"] == "passed" else "✕"
        print(f"    {marca} {a['title']} ({a.get('duration') or 0} ms)")
print()
print(f"Test Suites: {d['numPassedTestSuites']} passed, {d['numTotalTestSuites']} total")
print(f"Tests:       {d['numPassedTests']} passed, {d['numFailedTests']} failed, {d['numTotalTests']} total")
PY
}

echo ">> backend: pruebas unitarias con cobertura"
a_develop bibliotk-backend
(
  cd "$RAIZ/bibliotk-backend"
  encabezado "BACKEND UNIT TESTS & COVERAGE" bibliotk-backend "npm run test:cov"
  npm run test:cov 2>&1 | sin_ansi
) > "$EVID/backend-unit-coverage.txt"

echo ">> backend: suite E2E completa contra PostgreSQL"
(
  cd "$RAIZ/bibliotk-backend"
  npx jest --config ./test/jest-e2e.json --runInBand --json --outputFile="$TMP/e2e.json" > /dev/null 2>&1 || true
  encabezado "BACKEND E2E / INTEGRACION (Jest + Supertest + PostgreSQL)" bibliotk-backend "npm run test:e2e -- --runInBand --json (listado formateado por prueba)"
  formatear_jest "$TMP/e2e.json"
) > "$EVID/backend-e2e-integracion.txt"

echo ">> backend: suite de seguridad"
(
  cd "$RAIZ/bibliotk-backend"
  npx jest --config ./test/jest-e2e.json test/seguridad.e2e-spec.ts --json --outputFile="$TMP/seg.json" > /dev/null 2>&1 || true
  encabezado "BACKEND SEGURIDAD E2E (test/seguridad.e2e-spec.ts)" bibliotk-backend "npm run test:e2e -- test/seguridad.e2e-spec.ts --json (listado formateado por prueba)"
  formatear_jest "$TMP/seg.json"
) > "$EVID/backend-seguridad-e2e.txt"

echo ">> frontend: pruebas unitarias con cobertura (corrida de CI sobre develop)"
# Se toma la salida del paso "Run unit tests with coverage" de la CI de develop en lugar de una
# corrida local: con cobertura v8 y 16 workers en paralelo, dos pruebas pesadas pasan el límite
# de 5 s de Vitest en máquinas cargadas (ver BUG-019 en 07-registro-defectos.md).
git -C "$RAIZ/bibliotk-frontend" fetch -q origin
FRONT_SHA="$(git -C "$RAIZ/bibliotk-frontend" rev-parse origin/develop)"
FRONT_RUN="$(gh run list -R Biblio-TK/bibliotk-frontend --branch develop --event push --status success --limit 20 \
  --json databaseId,headSha --jq "map(select(.headSha == \"$FRONT_SHA\")) | .[0].databaseId // empty")"
if [ -z "$FRONT_RUN" ]; then
  echo "!! No hay una corrida exitosa de CI para develop ${FRONT_SHA:0:7}; espera a que termine y vuelve a correr." >&2
  exit 1
fi
gh run view "$FRONT_RUN" -R Biblio-TK/bibliotk-frontend --log \
  | awk -F'\t' '$2 == "Run unit tests with coverage" { sub(/^[^ ]+ /, "", $3); print $3 }' \
  | sin_ansi > "$TMP/front.txt"
encabezado_ci() {
  printf '=== %s ===\nFecha: %s\nCommit: %s (origin/develop)\nFuente: GitHub Actions run %s (https://github.com/Biblio-TK/bibliotk-frontend/actions/runs/%s), paso "Run unit tests with coverage"\nComando: %s\nNode: 22 (runner ubuntu-latest)\n---\n\n' \
    "$1" "$FECHA" "${FRONT_SHA:0:7}" "$FRONT_RUN" "$FRONT_RUN" "$2"
}
{
  encabezado_ci "FRONTEND UNIT TESTS" "npm run test:cov (ng test --watch=false --coverage)"
  cat "$TMP/front.txt"
} > "$EVID/frontend-unit-tests.txt"
{
  encabezado_ci "FRONTEND UNIT COVERAGE (@vitest/coverage-v8)" "npm run test:cov · excluidos: src/app/core/api/**, src/app/core/auth/testing/**, **/*.spec.ts"
  grep -E '^ +(Test Files|Tests|Duration) ' "$TMP/front.txt" || true
  echo
  sed -n '/% Coverage report from v8/,$p' "$TMP/front.txt"
} > "$EVID/frontend-unit-coverage.txt"

echo ">> GitHub: últimas corridas de CI"
{
  printf '=== GITHUB CI RUNS (ultimas 10 corridas por repositorio) ===\nFecha: %s\n' "$FECHA"
  for repo in bibliotk-backend bibliotk-frontend bibliotk-infra; do
    printf '\n>>> Biblio-TK/%s <<<\n' "$repo"
    gh run list -R "Biblio-TK/$repo" --limit 10 \
      --json databaseId,conclusion,status,headBranch,event,createdAt,workflowName,url \
      --jq '.[] | "\(.databaseId) | \(.conclusion // .status) | \(.headBranch) | \(.event) | \(.createdAt) | \(.workflowName) | \(.url)"'
  done
} > "$EVID/github-ci-runs.txt"

echo ">> GitHub: issues abiertas y bugs/security cerradas"
{
  printf '=== GITHUB ISSUES (ABIERTAS Y BUGS/SECURITY CERRADAS) ===\nFecha: %s\n' "$FECHA"
  for repo in bibliotk-backend bibliotk-frontend bibliotk-infra bibliotk-docs; do
    printf '\n>>> Biblio-TK/%s : OPEN ISSUES <<<\n' "$repo"
    gh issue list -R "Biblio-TK/$repo" --state open --limit 200 \
      --json number,title,labels,assignees,createdAt,url \
      --jq '.[] | "#\(.number) [OPEN] labels=[\([.labels[].name] | join(","))] assignees=[\([.assignees[].login] | join(","))] created=\(.createdAt) | \(.title) | \(.url)"'
    printf '\n>>> Biblio-TK/%s : CLOSED BUG & SECURITY ISSUES <<<\n' "$repo"
    gh issue list -R "Biblio-TK/$repo" --state closed --limit 500 \
      --json number,title,labels,createdAt,closedAt,url \
      --jq '.[] | select(any(.labels[]; .name == "bug" or .name == "security")) | "#\(.number) [CLOSED] labels=[\([.labels[].name] | join(","))] created=\(.createdAt) closed=\(.closedAt) | \(.title) | \(.url)"'
  done
} > "$EVID/github-issues-bugs.txt"

echo ">> Listo. Revisa los archivos en $EVID y los totales que citan 02, 03 y 04."

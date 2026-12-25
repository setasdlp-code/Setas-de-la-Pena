#!/bin/sh
# SessionStart: estado del árbol de trabajo de Setas OS en una pantalla.
#
# Existe para que un agente no gaste su primer ciclo de contexto averiguando
# en qué rama está, si el bundle quedó desfasado, si la compuerta empírica del
# perito puede correr y si los gates de navegador van a fallar por entorno.
# Solo lee: nunca construye, instala ni modifica nada.

ROOT="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}"
[ -d "$ROOT" ] || exit 0
APP="$ROOT/field-os-simulador/setas-os"

if ! command -v node >/dev/null 2>&1; then
  for d in "$HOME/.nvm/versions/node"/*/bin; do
    [ -x "$d/node" ] && PATH="$d:$PATH"
  done
  export PATH
fi

echo "── Setas OS ──────────────────────────────────────────────"

branch=$(git -C "$ROOT" rev-parse --abbrev-ref HEAD 2>/dev/null)
dirty=$(git -C "$ROOT" status --porcelain 2>/dev/null | wc -l | tr -d ' ')
echo "rama:    $branch (${dirty} archivo(s) sin commitear)"

# Bundle: build.test.js falla si el source-hash no coincide. Avisarlo antes de
# editar evita descubrirlo al final, con el diff ya armado.
if [ -f "$APP/simulador-app.js" ] && [ -f "$APP/simulador-app.jsx" ] && command -v node >/dev/null 2>&1; then
  banner=$(sed -n 's|^// source-hash: \([0-9a-f]\{64\}\)$|\1|p' "$APP/simulador-app.js" | head -1)
  actual=$(cd "$APP" && node -e 'const b=require("./build.js");process.stdout.write(b.sourceHash(b.readSources()))' 2>/dev/null)
  if [ -z "$banner" ]; then
    echo "bundle:  SIN BANNER — correr 'node build.js'"
  elif [ "$banner" = "$actual" ]; then
    echo "bundle:  al día"
  else
    echo "bundle:  DESFASADO — correr 'node build.js' y commitear simulador-app.js"
  fi
fi

# Corpus de campo: sin el archivo, perito-regression-report.js sale con código 1 (NO_CORPUS) y
# ningún cambio al modelo (analyze/scoring/perito-scenarios) es verificable.
if [ -s "$APP/ground-truth-fixtures.json" ]; then
  n=$(node -e 'const f=require("node:fs");try{const a=JSON.parse(f.readFileSync(process.argv[1],"utf8"));process.stdout.write(String(Array.isArray(a)?a.length:0))}catch(e){process.stdout.write("?")}' "$APP/ground-truth-fixtures.json" 2>/dev/null)
  echo "corpus:  $n lote(s) — compuerta del perito activa"
else
  echo "corpus:  AUSENTE — cambios a analyze()/scoring.js/perito-scenarios.js no son verificables"
fi

# Dependencias: sin node_modules, unos tests unitarios fallan con "Cannot find
# module" (yaml, fake-indexeddb). Es entorno, no producto; decirlo evita leerlo
# como regresión.
if [ -f "$APP/package.json" ] && [ ! -d "$APP/node_modules" ]; then
  echo "deps:    node_modules AUSENTE — correr 'npm ci' en field-os-simulador/setas-os antes de los tests"
fi

# Gates de navegador: la ruta del ejecutable la resuelve chromium-path.cjs, así
# que ya no hace falta exportar nada. Solo se avisa si no encuentra ninguno.
if [ -n "$SETAS_CHROMIUM_EXECUTABLE" ]; then
  if [ -x "$SETAS_CHROMIUM_EXECUTABLE" ]; then
    echo "gates:   Chromium vía SETAS_CHROMIUM_EXECUTABLE (tiene prioridad)"
  else
    echo "gates:   SETAS_CHROMIUM_EXECUTABLE apunta a algo que no existe; quitarla deja que se resuelva solo"
  fi
elif [ ! -e /opt/pw-browsers/chromium ] && [ ! -x /usr/bin/chromium ] \
     && [ -z "$(ls -d /opt/pw-browsers/chromium*-[0-9]* 2>/dev/null | head -1)" ]; then
  echo "gates:   sin Chromium visible — 'npx playwright install chromium' en field-os-simulador/setas-os"
fi

# MCP: los servidores se autoinstalan vía mcp/run_server.sh, pero el venv está
# en .gitignore — en un checkout nuevo el primer arranque tarda ~10 s. Decir en
# qué estado está evita interpretar esa demora (o un fallo) como "no hay MCP".
if [ -x "$ROOT/.venv/bin/python" ]; then
  echo "mcp:     setas · setas-bridge (venv listo)"
elif [ -f "$ROOT/mcp/run_server.sh" ]; then
  echo "mcp:     venv ausente — se crea solo en el primer arranque (~10 s)"
fi

echo "tests:   npm run test:unit (~5 s, sin navegador) · npm run test:gates (Playwright)"
echo "──────────────────────────────────────────────────────────"
exit 0

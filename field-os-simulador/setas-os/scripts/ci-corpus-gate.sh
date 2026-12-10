#!/bin/sh
# Traduce el código de salida de perito-regression-report.js al código del paso de CI.
#
#   ci-corpus-gate.sh <código>
#
#   0  corpus evaluado, sin regresión          → el job continúa
#   1  NO_CORPUS (archivo ausente)             → el job continúa, con aviso visible
#   2  regresión vs base o umbral excedido     → bloquea
#   3  corpus sucio (inválido / sin casos)     → bloquea
#   4  error operativo                         → bloquea
#   otro / ausente                             → bloquea
#
# Solo el 1 se tolera: tolerar también el 3 dejaría pasar un corpus defectuoso.
# El código 1 sigue visible en el log y en el resumen del job; no se oculta.

code="${1-}"

case "$code" in
  0)
    echo "perito:regression: corpus evaluado, sin regresión (exit 0)."
    exit 0
    ;;
  1)
    msg="NO_CORPUS (exit 1): no hay ground-truth-fixtures.json. Los cambios a analyze()/scoring.js/perito-scenarios.js NO fueron validados contra lotes reales — solo contra tests sintéticos y benchmark de literatura."
    echo "::notice title=NO_CORPUS (exit 1)::$msg"
    echo "$msg"
    if [ -n "${GITHUB_STEP_SUMMARY-}" ]; then
      {
        echo "### perito:regression — NO_CORPUS (exit 1)"
        echo ""
        echo "$msg"
      } >> "$GITHUB_STEP_SUMMARY"
    fi
    exit 0
    ;;
  2)
    echo "::error title=perito:regression::regresión o umbral excedido (exit 2)."
    exit 2
    ;;
  3)
    echo "::error title=perito:regression::corpus sucio: inválido o sin casos utilizables (exit 3)."
    exit 3
    ;;
  4)
    echo "::error title=perito:regression::error operativo (exit 4)."
    exit 4
    ;;
  *)
    echo "::error title=perito:regression::código de salida inesperado '${code}'."
    exit 5
    ;;
esac

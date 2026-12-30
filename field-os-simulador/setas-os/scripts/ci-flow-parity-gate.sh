#!/bin/sh
# Traduce el código de salida de flow-parity-report.js al código del paso de CI.
#
#   ci-flow-parity-gate.sh <código> <archivo-del-informe>
#
#   0  paridad exacta                          → el job continúa
#   2  deriva en el ranking                    → informa, con el diff en el resumen
#   4  error operativo                         → bloquea
#   otro / ausente                             → bloquea
#
# Por qué la deriva informa en vez de bloquear: el informe dice que el conjunto
# recomendado, su orden o su score se movieron respecto de la base, no que el
# cambio sea un defecto. Mover el ranking a propósito es trabajo legítimo —la
# cobertura del espacio de recetas lo movió en 46 de 64 corridas—, así que
# bloquear por defecto haría fallar casi todo PR de formulación. Lo que faltaba
# no era una prohibición sino ver qué se movió, y eso es lo que deja el resumen.
#
# Para exigir que cada cambio de comportamiento se declare antes de fusionar,
# basta poner FLOW_PARITY_BLOCK_ON_DRIFT=1 en el paso del workflow: no hay que
# tocar este script. El propio informe admite --allow-drift para ese flujo.
#
# Esto no es validación contra campo. Dice que el ranking se movió, no si
# acierta más; eso exige ground-truth-fixtures.json, que hoy no existe.

code="${1-}"
informe="${2-}"

# Vuelca el informe al resumen del job, si CI lo ofrece y el archivo está.
adjuntar_resumen() {
  [ -n "${GITHUB_STEP_SUMMARY-}" ] || return 0
  [ -f "$informe" ] || return 0
  {
    echo "### perito:flows — deriva en el ranking (exit 2)"
    echo ""
    echo "El conjunto recomendado, su orden o el score de algún Escenario cambiaron"
    echo "respecto de la base. No es un defecto por sí mismo: revisa el diff y decide."
    echo "No es validación contra campo."
    echo ""
    echo '```'
    # Tope defensivo: el resumen del job de GitHub admite 1 MiB.
    head -c 500000 "$informe" | head -n 1000
    if [ "$(wc -l < "$informe")" -gt 1000 ]; then
      echo ""
      echo "[…informe recortado a 1000 líneas; completo en el log del paso…]"
    fi
    echo '```'
  } >> "$GITHUB_STEP_SUMMARY"
}

case "$code" in
  0)
    echo "perito:flows: paridad exacta con la base (exit 0)."
    exit 0
    ;;
  2)
    msg="deriva en el ranking (exit 2): el conjunto recomendado, su orden o el score de algún Escenario cambiaron respecto de la base. No es validación contra campo: dice que el ranking se movió, no si acierta más."
    echo "::notice title=perito:flows — deriva (exit 2)::$msg"
    echo "$msg"
    adjuntar_resumen
    if [ "${FLOW_PARITY_BLOCK_ON_DRIFT-0}" = "1" ]; then
      echo "::error title=perito:flows::FLOW_PARITY_BLOCK_ON_DRIFT=1: la deriva bloquea. Declárala con --allow-drift y adjunta el diff al PR."
      exit 2
    fi
    exit 0
    ;;
  4)
    echo "::error title=perito:flows::error operativo (exit 4)."
    exit 4
    ;;
  *)
    echo "::error title=perito:flows::código de salida inesperado '${code}'."
    exit 5
    ;;
esac

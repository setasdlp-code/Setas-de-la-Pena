# Compuertas de comparación para cambios al modelo

Cambios a `analyze()`, `scoring.js`, `perito-scenarios.js` o al catálogo `SPP`/`INGS`
mueven la EB predicha y, a veces, el ranking que ve el usuario. Sin corpus de campo
(`ground-truth-fixtures.json` ausente) ninguno puede declararse «validado»: se
etiquetan **«no validado con corpus de campo»** y se miden con estas tres
herramientas, que comparan el árbol de trabajo contra revisiones fijas.

**Base fija:** `main` auditado `dba6d399` (benchmark de literatura: error medio
10,0 EB, máximo 18,0, 2 de 4 tratamientos dentro de la banda). Se compara siempre
contra ella (deriva acumulada, `--baseline=dba6d399`) y contra la revisión
inmediatamente anterior (paso a paso, `--previous=<rev>`).

| Herramienta | Qué mide | Sale distinto de 0 cuando |
|---|---|---|
| `npm run perito:literature -- --baseline=dba6d399 --previous=HEAD~1` | error por tratamiento contra EB publicada, con el modelo de cada revisión | un tratamiento empeora más de 5 EB sin justificación en `literature-benchmark-justifications.json` (4); la base no puede evaluar un tratamiento (3) |
| `npm run perito:flows -- --baseline=dba6d399 --previous=HEAD~1` | el ranking de producción: `runHybridRecipeSearch` → `searchScenarios` (Generador) y el puente del Perito en el Formulador; con inventario de catálogo y de bodega, e historial vacío y simulado | cualquier cambio en límite de Escenarios, orden, descartes, recomendación, tratamiento, score o desglose (2). `--allow-drift` lo acepta para cambios de comportamiento declarados, con el diff adjunto al PR |
| `npm run perito:drift -- --baseline=dba6d399` | EB, C:N, score y status de los presets del catálogo | `--fail-on-drift` y hay deriva (2) |

`perito:regression` sigue siendo la compuerta contra lotes reales. Sin archivo de
corpus sale `1 / NO_CORPUS`; un corpus presente pero inválido o sin casos utilizables
sale `3`. En CI solo el `1` deja continuar (`scripts/ci-corpus-gate.sh`).

## Reglas

- Un cambio **sin efecto predictivo** exige paridad exacta en `perito:flows` contra la
  base y contra la revisión anterior. Si la paridad se rompe, el cambio deja de ser
  de esa clase y se evalúa como cambio de comportamiento.
- Un cambio **de comportamiento** declara su deriva (`--allow-drift`), adjunta el diff
  de `perito:flows` y de `perito:drift`, y no empeora ningún tratamiento del benchmark
  más de 5 EB; si lo hace, la justificación (id, `maxDelta`, motivo, fuente) va en
  `literature-benchmark-justifications.json` y en el ADR del cambio.
- Estas herramientas dicen que el modelo se movió, no que acierta más. Afirmar mejora
  predictiva en Tenjo requiere corpus de campo.
- El Flujo A ejecuta `simulador-app.js`: tras tocar `simulador-app.jsx` o `views/*.jsx`
  correr `node build.js` antes de medir.

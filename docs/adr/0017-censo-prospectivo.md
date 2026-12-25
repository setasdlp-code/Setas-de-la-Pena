# ADR-0017: Conciliación al corte en la captura del corpus

Status: Accepted
Date: 2026-12-24
Extends: ADR-0013 (verificación de pronósticos)

## Contexto

`npm run perito:regression` sale con `NO_CORPUS` desde que existe: no hay un solo lote con
`ebReal`. Para construir el corpus ya existían las dos piezas difíciles —
`build-ground-truth-corpus.js`, que lee el respaldo de Bitácora y delega la elegibilidad del
resultado final en `historical-calibration.js`, y `eb-forecast-record.js`, que congela el
pronóstico que el usuario vio— pero no estaban conectadas, y faltaba la parte del protocolo que
decide qué significa cada lote.

`PERITO-VALIDACION.md` § «Conciliación al corte» exige asignar cada lote inscrito a la primera
categoría aplicable (A–E), comprobar que el censo N cuadre con A+B+C+D+E y publicar la
disponibilidad del pronóstico (N−A)/N y la fracción evaluable E/N. Nada de eso estaba
implementado, y escribirlo después de ver los errores es exactamente lo que el protocolo
prohíbe.

El riesgo concreto no era quedarse sin corpus: era construir uno y leerlo mal. El constructor
acepta cualquier lote con cierre válido y receta evaluable, sin mirar si alguna vez hubo un
pronóstico congelado. Un corpus así sirve para detectar que un cambio de software movió la
predicción, y no sirve para decir que el Perito acertó, porque el número contra el que se
compara se reconstruyó después de conocer el resultado. Sin el censo, las dos lecturas se
confunden en la misma cifra.

## Decisión

**El corpus y el censo responden preguntas distintas y no se filtran entre sí.** Un lote sin
pronóstico congelado entra al corpus —la regresión de software lo aprovecha— y cuenta como
categoría A, de modo que no puede sostener una afirmación prospectiva.

- **`prospective-census.js`** traduce a las cinco categorías los motivos que ya emiten los dos
  módulos canónicos. No define elegibilidad: la del resultado final es de
  `historical-calibration.js` (`HISTORY_ELIGIBILITY.md`) y la del pronóstico congelado es de
  `eb-forecast-record.js` (`evaluateForecast`). Una tercera definición de «par prospectivo
  válido» sería el defecto que esos dos existen para evitar. Una prueba comprueba que todo
  motivo de `EXCLUSION_LABELS` tenga categoría asignada; un motivo desconocido cae en C y se
  declara en el informe en vez de desaparecer dentro de un recuento.
- **`--asof=AAAA-MM-DDTHH:MM:SSZ`** fija el corte en UTC. Sin él el corte es el momento de la
  corrida, que para un informe fechado no sirve.
- **`--verificacion=<externo.json>`** aporta la evidencia externa que el protocolo exige: una
  fila por lote, con las tres marcas de tiempo y la EB, y un `source` que diga de dónde salió.
  Las marcas se comparan exactas y la EB con 0,05 pp de tolerancia. **Sin ese archivo ningún
  lote llega a la categoría E**, y eso no es un defecto del arnés: significa que lo registrado
  no está acreditado contra nada distinto del propio documento del lote.
- Con E vacío el resultado principal devuelve `null` y se imprime «sin datos». Un cero se
  leería como acierto perfecto.
- Los cierres con rendimiento cero confirmado se quedan en E si cumplen lo demás y se informan
  aparte.

El procedimiento operativo queda en `field-os-simulador/setas-os/CAPTURA-CORPUS.md`: exportar
el respaldo, fijar el corte, armar la verificación, construir en seco, leer el censo, correr la
compuerta.

## Consecuencias

- La captura se puede ejecutar hoy; lo que falta son lotes cerrados, no herramienta.
- Para que un lote llegue a E, la app tiene que haber guardado `forecastSnapshot` al crearlo —
  solo lo hace el Formulador con receta balanceada, no un lote escrito a mano en Bitácora — y
  alguien tiene que acreditar la cronología desde fuera. Lo primero es una propiedad del flujo
  actual, no de este cambio; el censo lo vuelve visible como categoría A en vez de dejarlo
  pasar.
- Un defecto encontrado al escribir esto: `evaluateForecast` pasa a `batchOutcome` las cosechas
  que reciba, así que con el arreglo completo la EB de cada lote salía de la cosecha de todos.
  El censo filtra por lote antes de evaluar y una prueba lo fija.
- Ninguna cifra del modelo cambia: `perito:drift` sin deriva y el benchmark de literatura
  igual. Esto no mejora la exactitud; hace que la exactitud se pueda afirmar o negar con
  honestidad cuando haya datos.

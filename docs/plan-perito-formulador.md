# Plan de implementación de Perito y Formulador

El operador debe poder ver qué impide preparar la receta, llegar a la fila correcta y volver a comprobar el resultado sin perder el borrador.

El [primer plan](https://github.com/setasdlp-code/Setas-de-la-Pena/blob/859864595224d6eb503bf45d1ab3d2f40970e7a9/docs/plan-perito-formulador.md) pedía llevar el aviso a la fila. El Perito ya lo hacía en la versión `85986459` de `main`. Faltaba que la acción principal del Formulador, la bandeja y la revisión dieran la misma indicación. El caso de control es una receta de dos filas con 100 % y 0 %.

## Trabajo delegado y presupuesto

Luna, Sol y Terra investigaron la misma versión en paralelo y en modo de lectura. Codex integra el cambio en una sola rama, edita las fuentes, genera el paquete y ejecuta las pruebas. Las rutas de código parten de `field-os-simulador/setas-os/`.

El reparto sigue las capacidades de los modelos disponibles en esta sesión. Luna cubre las comparaciones repetitivas por su bajo coste. Sol recibe más contexto para revisar dependencias entre módulos y comprobar que una corrección de interfaz conserve las restricciones del lote. Terra se especializa en interacción visual y comprueba lo que ocurre en el navegador. El [enrutador del repositorio](ccr-routing-strategy.md) documenta versiones anteriores. Esta entrega deja su configuración intacta.

| Orden y responsable | Encargo y entrega | Entrada | Salida |
|---|---|---:|---:|
| 1A · Luna · `gpt-6-luna` | Ejecutar la matriz de casos repetitivos con Node. Comparar `mass-balance.js`, `perito-readiness.js` y `formulator-api.js`. Devolver los valores que producen desacuerdo y el comando mínimo. | 4 500 | 700 |
| 1B · Sol · `gpt-6.2-sol` | Rastrear qué decide la acción principal, qué verifica la preparación y qué pruebas protegen ambos contratos. Proponer el cambio más pequeño que conserve las reglas. | 7 000 | 1 000 |
| 1C · Terra · `gpt-6.1-terra` | Reproducir 100 + 0 con Chromium a 1280 y 390 px. Identificar el aviso, el control enfocado al pulsar Intro y su posición en pantalla. Entregar selectores y resultado. | 6 500 | 1 300 |
| 2 · Codex | Integrar 1A–1C, añadir pruebas que reproduzcan los fallos, modificar las fuentes y regenerar `simulador-app.js` y `sw.js`. | — | — |
| 3 · Sol · revisión independiente | Revisar los cambios en validación, preparación y deshacer cuando se toque una condición de aceptación. Se activó al separar el error de balance de preparación. | 5 500 | 800 |
| 4 · Codex | Corregir los hallazgos, repetir las comprobaciones y dejar los resultados junto al cambio. | — | — |

La primera ronda suma 18 000 tokens de entrada y 3 000 de salida. Con la revisión independiente, el **presupuesto delegado es de 27 300 tokens**. Esta estimación excluye el trabajo de integración. En esta sesión no hubo telemetría de consumo por agente.

### Control de consumo

- Enviar a Luna la matriz de casos, a Sol las funciones afectadas y a Terra la ruta de navegación y los tamaños de pantalla. Excluir el paquete generado y los registros completos.
- Entregar el resultado, un comando o selector y el primer fallo reproducible. Si hay medición, registrar modelo, tarea, tokens de entrada y salida y reintentos.
- Al llegar al 80 % de una partida, resumir el pendiente en menos de 200 palabras y limitar la siguiente lectura al fallo. Si se agota, devolver el caso a integración antes de abrir otra ronda.

## Implementación y criterios de aceptación

| Prioridad | Cambio | Cómo comprobarlo |
|---|---|---|
| 1 · Diagnóstico | Compartir `recipeRowIssue` desde `mass-balance.js`. Distinguir receta vacía, duplicados, ingrediente desconocido y porcentaje inválido. Usar la tolerancia común en la API. | Con 100 + 0, Perito y Formulador nombran la segunda fila. Una propuesta ajena al catálogo activo se rechaza antes de reemplazar el borrador. |
| 2 · Corrección | En `simulador-app.jsx` y las vistas del Formulador, priorizar la corrección de fila sobre el balance automático. Asociar el aviso visible al campo. | Intro abre la bandeja y enfoca la fila. Si está fijada, enfoca el botón para desbloquear y espera una decisión. Si la revisión caducó, el ingrediente desapareció o hay duplicados, enfoca la lista. Se conservan valores, bloqueos y existencias. |
| 3 · Preparación | Identificar en `launch-plan.js` el error específico de total y mostrarlo en ambos paneles. Mantener las tolerancias existentes de formulación (±0,5 puntos) y preparación (±0,15 puntos). | A 99,8 % la composición cumple la tolerancia general. Se explica el requisito de preparación y se ofrece «Balancear 100%». Con todos los porcentajes fijados, se indica que hace falta desbloquear un ingrediente y se conserva el borrador. |
| 4 · Verificación | Cubrir teclado, bandeja cerrada, filas reordenadas y pantallas de 320, 390 y 1366 px. Verificar el flujo con el puente del Perito y sin él. | 99,49 % y 100,51 % quedan fuera del margen general. 99,5 % y 100,5 % se admiten, incluso con ruido de ±1e-10. Al corregir, se retira el aviso y se vuelve a evaluar la receta. |

## Verificación reproducible

Desde la raíz de Setas OS, ejecutar en este orden.

```sh
node build.js
node --test mass-balance.test.js formulator-native-adapter.test.js perito-readiness.test.js perito-ui-bridge.test.js perito-input-bridge.test.js preparation-snapshot.test.js navigation-workspaces.test.js launch-plan.test.js build.test.js design-tokens.test.js release-assets.test.js
node e2e/formulator-review.browser.cjs
node e2e/perito-readiness.browser.cjs
npm test
npm run perito:drift -- --baseline=85986459 --fail-on-drift
npm run perito:regression -- --baseline=85986459
git diff --check
```

### Resultados de la implementación

- Pasaron las 110 pruebas específicas. En Chromium, el Formulador pasó a 320, 390 y 1366 px, incluyendo cierre y reapertura de la bandeja, acceso con teclado y comprobación de que el encabezado deja pulsar el botón y el campo. El recorrido del Perito conservó el borrador y los bloqueos. Se comprobó con datos sintéticos que el adaptador nativo rechaza un ingrediente desconocido antes de aplicar la receta.
- En la ejecución general pasaron 2 615 pruebas unitarias. Una prueba móvil alcanzó su límite de 45 segundos al coincidir con otro navegador. Pasó en 29,4 segundos por separado, con el mismo límite. Al repetir `npm run test:gates`, pasaron las 19 pruebas de navegador. En equipos con dos núcleos, ejecutar los comandos de navegador de uno en uno.
- La comparación con la base conservó la eficiencia biológica estimada, la relación C:N, la puntuación y el estado de las 27 recetas de referencia. La prueba contra mediciones de campo devolvió `NO_CORPUS` porque falta `ground-truth-fixtures.json`. El procedimiento de validación está en [CAPTURA-CORPUS.md](../field-os-simulador/setas-os/CAPTURA-CORPUS.md).

## Límites y reversión

Se mantienen las reglas de producción, los parámetros científicos, la puntuación y el inventario. Si una acción de revisión altera el borrador, detener la publicación, conservar el caso fallido y revertir la navegación afectada en la rama de trabajo. La fusión y el despliegue quedan bajo decisión humana.

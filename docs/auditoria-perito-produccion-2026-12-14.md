# Auditoría del Perito y la preparación de producción

14 de diciembre de 2026 · Setas OS · base publicada `64d9c321`

## Decisión

Conservar los parámetros científicos actuales. Los resultados disponibles no permiten estimar el error en Tenjo. El intervalo de eficiencia biológica (EB) sirve de orientación y su cobertura local sigue sin medirse. La verificación documental del panel no autoriza la ejecución de un lote en Bitácora.

## Evidencia y límites

| Comprobación | Resultado | Interpretación |
|---|---|---|
| Catálogo de producción | 9 especies y 88 ingredientes | Los intervalos revisados están ordenados, los valores centrales están dentro de sus límites y los identificadores de especies existen. Esto comprueba coherencia interna. |
| Sincronización con la base de conocimiento | 0 desacuerdos reales detectados, 8 diferencias de representación, 1 entrada exclusiva de la base y 17 exclusivas de la aplicación | El informe abarca más módulos que el Formulador. Los campos sin contraparte siguen pendientes de trazabilidad. |
| Referencias internas | 27 recetas sin cambios en EB, relación C:N, puntuación ni estado | Comprueba estabilidad respecto de la versión publicada. |
| Literatura incluida en el repositorio | 4 observaciones de 2 estudios, error absoluto medio de 10,2 puntos de EB y máximo de 18. La banda contiene 2 de 4 valores. El orden coincide en 1 de 3 pares comparables. | Muestra exploratoria pequeña. Tres observaciones provienen del mismo estudio. No se revisaron de nuevo los artículos originales. |
| Evidencia de campo | La prueba devuelve `NO_CORPUS` porque falta `ground-truth-fixtures.json` | Quedan pendientes el error y la cobertura locales. No sustituir las mediciones por datos sintéticos. |

## Correcciones

- El evaluador de campo excluye observaciones vacías, booleanas, negativas o de tipo incorrecto. Distingue una medición de cero de una predicción ausente.
- El Perito mantiene pendiente la cobertura cuando falta una humedad válida. El panel de preparación distingue la ausencia de evaluación de un recuento de cero críticos.
- Una lectura con una métrica distinta de la solicitada queda pendiente. Se comprueban fechas de calendario, recuentos enteros y detalles de inspección. Si un requisito deja de estar verificado, la revisión final se marca pendiente.
- Los registros dañados se conservan. No se modificaron inventarios, permisos de ejecución, reglas de Firestore ni parámetros biológicos.

## Reproducción

Desde la raíz, ejecutar `python3 scripts/quality/check_kb_sync.py --fail-on-mismatch`. Desde `field-os-simulador/setas-os/`, ejecutar `npm run perito:literature`, `npm run perito:drift -- --baseline=64d9c321 --fail-on-drift`, `npm run perito:regression` y `npm test`. Las pruebas de integración específicas son `node e2e/perito-readiness.browser.cjs` y `node e2e/production-readiness.browser.cjs`.

La siguiente revisión debe separar las observaciones usadas en calibración de las reservadas para evaluación, informar el número de casos por especie y documentar las exclusiones. Hasta contar con evidencia independiente, no atribuir a la banda una probabilidad de cobertura.

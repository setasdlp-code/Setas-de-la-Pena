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

## Ampliación de la auditoría documental

DEC-035 amplía la revisión a las dependencias de cada afirmación. La comprobación automática de estructura se ejecuta con `python3 scripts/quality/audit_kb.py` y forma parte de `scripts/quality/run.sh`. Recorrió 202 documentos Markdown y examinó 748 referencias declaradas en las cabeceras. El control verifica destinos locales, sin evaluar el contenido de cada cita ni sus anclas. También revisó las relaciones declaradas entre 5 fichas de especies y 6 entradas de sustratos de los metadatos. Sus identificadores tienen un alcance distinto del catálogo de Setas OS.

| Registro | Filas | Cantidad pendiente | Sin fecha de verificación física |
|---|---:|---:|---:|
| Consumibles | 28 | 6 | 14 |
| Equipos | 50 | 0 | 4 |
| Materiales | 13 | 8 | 7 |
| Total | 91 | 14 | 25 |

Hay 27 registros distintos afectados. Doce carecen de ambos datos. Conciliar primero esos doce con un registro de verificación existente o con un conteo físico documentado. Una fecha ausente no demuestra que el artículo nunca se revisó.

### Correcciones y pendientes

- En el índice, DOC-0164 y DOC-0165 pasaron de autoridad y condición canónica vacías a biblioteca de investigación y síntesis no canónica según CANON §14 y el esquema del índice.
- La plantilla de flujo tenía una lista YAML como título. Ahora el título es texto y coincide con el índice. El plan de Home Assistant identifica en su cabecera las dos fuentes que ya citaba en el cuerpo.
- Quedan siete documentos activos sin fuentes declaradas en los campos revisados. Son candidatos a revisión manual del texto. El listado se reproduce con el comando anterior. No se infirió que carezcan de respaldo.
- Ningún dato físico fue completado por inferencia. La comparación de Setas OS sigue mostrando 17 entradas exclusivas de la aplicación, una exclusiva de la KB y ocho diferencias de representación.

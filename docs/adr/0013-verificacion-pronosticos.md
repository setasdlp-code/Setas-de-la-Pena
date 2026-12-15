# ADR 0013 · Verificación de pronósticos del Perito

Estado propuesto para revisión antes de activar un registro externo.

## Problema

Las marcas de tiempo del cliente pueden editarse en conjunto. Una secuencia plausible no basta para saber si el pronóstico existía antes de conocerse el resultado. Además, JavaScript puede convertir un campo nulo en cero al restar.

## Decisión

La evaluación rechaza centros o límites ausentes, no numéricos, infinitos o con límites invertidos. Conserva ceros numéricos. Para la elegibilidad prospectiva exige una verificación externa síncrona afirmativa del lote, la instantánea completa, el resultado y las tres fechas. Sin verificación, la vista habitual permite comparaciones retrospectivas y la evaluación con corte queda pendiente. No cambian el cálculo de EB, la confianza ni el orden de las alternativas.

El adaptador de referencia para Node registra tres eventos firmados con Ed25519, uno por lote y tipo. El primer resultado se registra incluso si falta el pronóstico, para impedir su incorporación tardía. Los eventos usan el reloj del registrador. La lectura se realiza con una clave pública independiente de los registros.

## Límites

La exclusividad de creación protege frente a reescrituras por la API. Las firmas detectan modificaciones. Un administrador con acceso al almacenamiento puede borrar archivos. La firma tampoco acredita que el primer evento se haya comunicado a tiempo. Antes de activar el sistema hacen falta custodia independiente de la clave, reloj y fuente de eventos fiables, almacenamiento con retención protegida, conciliación con el censo y revisión de incidentes. El navegador sigue sin autoridad de registro. No se despliega infraestructura ni se generan claves persistentes en esta revisión.

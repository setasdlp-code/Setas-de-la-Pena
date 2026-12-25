# Validación prospectiva del pronóstico de EB

La pregunta principal es cuánto se desvía el valor central mostrado al usuario del resultado final de cada lote local. Este protocolo propone reglas para un informe independiente. La ejecución de las pruebas de software no acredita su cumplimiento.

## Evidencia de partida

En la revisión `12daf0de`, `npm run perito:literature` contó cinco referencias, cuatro evaluables, una excluida por correspondencia incompleta con el catálogo (Xu 2020) y ninguna reservada. Tres observaciones proceden de El Sebaaly 2024 y una de Zhou 2025. El error absoluto medio fue 10,2 puntos porcentuales (pp) por observación y 7,2 pp dando igual peso a cada estudio. Al omitir el primero queda 1,2 pp y al omitir el segundo queda 13,2 pp. El error firmado medio fue −5,9 pp. La banda incluyó 2 de 4 resultados con una anchura media de 28,3 pp. El orden coincidió en 1 de 3 pares, todos del mismo estudio y con observaciones compartidas.

Estas publicaciones ya se consultaron. No constituyen una reserva independiente. En esa revisión `npm run perito:regression` devolvió `NO_CORPUS` por ausencia de `ground-truth-fixtures.json`. La exactitud local queda sin evaluar. Una reproducción posterior con datos históricos sirve para detectar cambios de software, pero no demuestra qué vio el usuario antes de conocer el resultado.

## Antes de abrir la cohorte

1. Registrar en un documento fechado y versionado la población local, inicio inclusivo y fin exclusivo de inscripción, fecha de corte de seguimiento en UTC, responsable, versión de modelo y catálogo, criterios de cierre y fuente independiente de verificación. Fijar el corte sin consultar errores. Archivar cualquier enmienda con fecha y motivo.
2. Inscribir consecutivamente todos los lotes reales del ámbito definido, incluso sin pronóstico. Usar una fila por identificador de lote. Conciliar duplicados y conservar un registro de conflictos. Excluir ensayos de software, simulaciones y literatura del censo local. Identificar grupos que compartan origen para evitar tratar copias o subdivisiones como evidencia independiente.
3. Congelar el primer pronóstico presentado para el lote con sus entradas, versión, valor central y extremos visibles. Conservar las revisiones posteriores por separado. Exigir evidencia externa que vincule el registro al lote, pronóstico y resultado. Verificar captura ≤ registro < primer resultado ≤ disponibilidad del resultado final ≤ corte. Una fecha declarada por el cliente es insuficiente.
4. Separar por tiempo y por grupo los datos usados para ajustar el modelo de los destinados a evaluarlo. Si cambia la versión, abrir una serie separada. Reservar una cohorte futura para confirmar cualquier ajuste motivado por este análisis.

## Conciliación al corte

Asignar cada lote a la primera categoría aplicable y conservar los demás motivos como etiquetas secundarias. Publicar recuentos por motivo y versión.

| Categoría | Regla |
| --- | --- |
| A | Sin pronóstico original utilizable al corte |
| B | Sin cierre confirmado al corte, incluidos pendientes, abandonos y seguimiento perdido, desglosados |
| C | Cierre con registros contradictorios, incompletos o denominador inválido |
| D | Cronología o procedencia sin verificar, o resultado conocido antes del registro |
| E | Par prospectivo válido con pronóstico original y resultado final verificado |

`prospective-census.js` implementa esta asignación y `node build-ground-truth-corpus.js
--bitacora=... --asof=... --verificacion=...` la publica junto al corpus (ADR-0017; el
procedimiento está en `CAPTURA-CORPUS.md`). El corpus y el censo no se filtran entre sí: un lote
sin pronóstico congelado entra al corpus, porque la regresión de software lo aprovecha, y cuenta
como categoría A. Sin el archivo de verificación externa ningún lote llega a E.

El censo N debe coincidir con A + B + C + D + E. Informar disponibilidad del pronóstico (N − A)/N y fracción evaluable E/N. Separar los cierres con rendimiento cero confirmado y mantenerlos en E si cumplen los demás criterios. La ausencia de registros no acredita un cero. Calcular la EB observada como 100 × masa fresca total registrada al cierre / masa seca del lote, en unidades compatibles y con denominador positivo. Contar cada registro válido una sola vez.

## Análisis predefinido

- **Resultado principal.** En E, calcular para cada lote el error firmado como valor central mostrado menos EB observada. Sumar los valores absolutos y dividir por E. Cada lote pesa igual. Expresar en pp y redondear solo al presentar.
- **Resultados secundarios.** Informar media firmada, mediana del error absoluto y máximo. Para bandas válidas con ambos extremos finitos y ordenados, informar aciertos inclusivos / bandas válidas, cantidad sin banda válida y anchura media en ese mismo subconjunto. La cobertura observada por sí sola no asigna una probabilidad nominal a la banda.
- **Datos escasos.** Con denominador vacío mostrar «sin datos» y devolver null. Publicar el número de grupos independientes y repetir la media principal omitiendo un grupo cada vez. Mostrar el rango de esas medias como sensibilidad, sin interpretarlo como intervalo de confianza. Con un solo grupo la sensibilidad queda sin datos.
- **Sesgo de selección.** Comparar E/N por periodo, versión y grupo de origen. Describir por separado los valores pronosticados disponibles dentro y fuera de E. Si faltan cierres, limitar la conclusión a los pares observados. No imputar resultados ni eliminar errores extremos por su magnitud.
- **Comparaciones.** Si se registraron dos versiones antes del desenlace, comparar solo lotes con ambos pronósticos válidos. Publicar el tamaño de la intersección, las pérdidas por versión y la media de las diferencias de error absoluto (nueva menos anterior). Un valor negativo favorece a la nueva en esos pares. Mantener aparte toda reconstrucción retrospectiva.

El primer informe es descriptivo. Para una decisión de aprobación posterior, acordar antes de abrir otra cohorte el margen de error aceptable, la precisión requerida y el tamaño muestral considerando la dependencia entre lotes. La evidencia publicada disponible no justifica fijar esos umbrales locales.

## Seguimiento de la trazabilidad

En la base de la segunda auditoría, `python3 scripts/quality/check_kb_sync.py` desde la raíz informó cero discrepancias de valor, ocho de representación y una ficha solo en KB (Pleurotus eryngii). Quedaron 17 entradas de la aplicación sin contraparte detectada.

| Entradas | Área pendiente de cotejo |
|---:|---|
| 3 | CO₂ de P. djamor, H. erinaceus y L. edodes |
| 1 | Rendimiento por bloque en indicadores |
| 1 | Eficiencia biológica de masters_mix |
| 12 | Tres métodos de extracción por cada una de cuatro especies |

Antes de cambiar valores, comprobar si la ausencia obedece al formato de la KB, registrar fuente y ubicación cuando existan y repetir el cotejo. La falta de correspondencia automática no demuestra un error científico. Las cifras del informe bibliográfico se revisan aparte, contra las transcripciones de los artículos.

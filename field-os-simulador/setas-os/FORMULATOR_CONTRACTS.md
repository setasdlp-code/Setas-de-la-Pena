# Contratos de análisis

Los módulos exponen CommonJS y una API de navegador. Se cargan en el mismo orden en el shell y en el banco de pruebas. Las funciones reciben objetos y mantienen intactos los argumentos.

| Función | Entradas | Interpretación |
| --- | --- | --- |
| SetasPassport.buildPassport | recipe, ingredients del catálogo, invLotes | Filas con porcentaje seco, fuentes por campo y promedio de precios de lotes activos. |
| SetasFormulationSensitivity.evaluateSensitivity | recipe, sKey, ingredients, spp | Informe de assessRobustness con semilla fija o null si faltan datos. |
| SetasFormulationMargin.evaluateMargin | batchCost, dryKg, eb, band, salePrice, extraCosts | Costo y margen en COP por lote, equilibrio en COP/kg fresco. EB en porcentaje. Importes desconocidos devuelven null en los resultados dependientes. |
| SetasFormulationPriorities.priorities | passport, report, margin | Orden por amplitud aislada de EB, precios faltantes y cambio de signo del margen. |
| SetasFormulationHistory.evidence | sKey, recipe, rows de Bitácora | Estados empty, excluded, different o matched. Solo matched expone promedio y similitud. |

La vista guarda precio y costos en memoria durante la comparación del mismo lote. Un cambio de especie, número o peso de bolsas o humedad objetivo inicia otro escenario.

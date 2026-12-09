# Investigación: EB de shiitake en bolsa de aserrín suplementado (2026-12-05)

Alcance: revisar el rango `eb_baseline 30 / eb_optimal 60` de *Lentinula edodes* (KB `lentinula_edodes.md`, `substrate-catalog.js`, `species-targets.js`) contra la literatura. Solo investigación; no se editó código ni KB. Fuentes abiertas el 2026-12-05; el texto completo se leyó donde se indica "texto completo", y en el resto solo el resumen o una extracción parcial.

## 1. Los casos del benchmark

`literature-eb-benchmark.json` tiene 4 entradas de shiitake: 3 de El Sebaaly 2024 (cuentan en las métricas) y 1 de Zhou 2025 (`useInMetrics:false`). La corrida actual de `perito-literature-benchmark.js` da, para la versión actual, error medio 33,1 puntos (máximo 40,7) con predicciones de 31,7 / 34,5 / 33,4 %. Con la variante H-B (roble con C/N distinto) baja a 20,5.

### El Sebaaly et al. 2024 (texto completo, PMC11575786)
*PLoS One* 19(11):e0309787. Cepa 3782 (tienda "Mushies"), Líbano (Ghazir).

| Caso del JSON | EB del JSON | EB en el artículo | Estado |
|---|---|---|---|
| roble 80 + salvado 20 | 59,7 | 59,7 ± 9,3 | correcta |
| eucalipto 80 + salvado 20 | 65,0 | 65,0 ± 6,2 | correcta |
| eucalipto 40 + roble 40 + salvado 20 | 74,1 | 74,1 ± 3,7 | correcta |

- **Base de cálculo:** EB = peso fresco total de setas (g/bolsa) / peso seco inicial del sustrato × 100 (ecuación 10 del artículo). Es la base seca estándar. El JSON dice "denominador sin confirmar": ya está confirmado.
- **Oleadas:** 2 (H1 y H2, con inmersión en agua con hielo 24 h para la segunda). El JSON tiene `flushes: null`.
- **Proceso:** vapor 120 °C, 6 h, bolsas de 1 kg con filtro (48 × 19,5 × 11,5 cm), spawn 2 %, humedad 60–70 % estimada a mano. El JSON dice "sin confirmar".
- Las proporciones "800–200" y "400-400-200" no traen unidades en el artículo. Se leen como g por kg de mezcla (80/20 y 40/40/20); no es seguro si son peso húmedo o seco, y para el cálculo es un efecto menor.
- Entorno: incubación 20–22 °C, fructificación 16 °C, HR > 90 %.
- Nota de independencia: Nabhan et al. 2025 (PeerJ 13:e18622, doi 10.7717/peerj.18622, mismo grupo) repite el control roble-salvado con EB 59,7 % (con suplemento Lithovit 66,2 %; arce 42,2 / 53,5; manzano 35,3 / 45,6). Parece el mismo control reutilizado: no cuenta como segunda fuente independiente.

### Zhou et al. 2025 (texto completo, PDF de MDPI)
*Fermentation* 11(5):245, doi 10.3390/fermentation11050245. Cepa 0912 (China, Hebei).

- Cifra confirmada: tratamiento OS (roble 78 % + salvado de trigo 20 % + yeso 1,5 % + cal 0,5 %) = **92,42 %** (40,33 kg / 50 bolsas). El mejor, BLS (robinia), 97,26 %.
- **La cifra no es "sobre peso fresco" en el sentido del JSON.** El artículo define BE = peso de setas frescas / peso del sustrato **seco** × 100 (ecuación 1): la misma base que El Sebaaly. El motivo de exclusión del JSON ("denominador no comparable, SH08") no se sostiene para este artículo.
- Lo que sí difiere: **5 oleadas**, bolsas de **2,5 kg** (16 × 55 cm), humedad 55–60 %, esterilización a 100 °C / 24 h a presión atmosférica (no 121 °C). Con 0,807 kg/bolsa y EB 92,42 %, el sustrato seco es ≈ 0,87 kg, o sea ≈ 35 % de sólidos: coherente.
- La "cal" es cal (0,5 %), no carbonato. El JSON la reconstruye como carbonato y dice "identidad sin confirmar".
- Conclusión: Zhou es un caso válido, con más oleadas, y se puede incluir en las métricas si se anota la diferencia de oleadas.

## 2. Literatura 2010–2026 sobre EB de shiitake en sustratos de aserrín

Todas con EB = setas frescas / sustrato seco, salvo indicación.

| Estudio | Sustrato | Proceso / bolsa | Oleadas | EB (%) | Lectura |
|---|---|---|---|---|---|
| Moonmoon et al. 2010, *Saudi J Biol Sci* 18(4):323, doi 10.1016/j.sjbs.2010.12.008 (Bangladesh, trópico) | aserrín (tipo no indicado) + salvado de trigo 10–40 % | 500 g | no indicado (104–147 d) | hasta **76,6** (25 % salvado) | resumen/extracción; el resto de tratamientos solo en una figura |
| Xu et al. 2020, *RSC Adv* 10:9798, doi 10.1039/c9ra10405d (China) | aserrín 80 % + salvado 18 % + yeso, cal, azúcar (control) | no leído | 3 | control **54,8**; mezclas con tusa/rastrojo 50–64 | extracción parcial |
| Gao et al. 2020, *Sci Rep* 10:1814, doi 10.1038/s41598-020-58778-x (China) | aserrín de roble + salvado 18 % (+ paja de arroz 0–80 %) | no leído | 1 | control **48,7**; mezclas 36–50 | una sola oleada |
| Holgado-Rojas et al. 2019, *Ecología Aplicada* 18(2), doi 10.21704/rea.v18i2.1331 (Cusco, Perú) | aserrín de eucalipto (fórmulas de Martínez-Carrera 1984 y Ardón 2007) | pasteurizado 65 °C / 5 h, bolsas de 2 kg | no indicado (ciclo 135–155 d) | **40,6** (Harin, ≈2.929 m) y **51,3** (San Nicolás de Bari, ≈3.405 m); sin cosecha en Huayllay | texto completo; EB sobre kg de sustrato seco; es el único caso andino |
| El Sebaaly et al. 2024 (arriba) | roble/eucalipto/arce + salvado 20 % | 120 °C 6 h, 1 kg | 2 | roble 59,7; eucalipto 65,0; mezcla 74,1; arce 45,1; mezclas con arce 52,5–57,5 | texto completo |
| Nabhan et al. 2025, *PeerJ* 13:e18622 | roble/arce/manzano + salvado 20 % | como arriba | 2 | 35,3–66,2 | texto completo hasta el 100 000.º carácter |
| Zhou et al. 2025 (arriba) | roble 78 % + salvado 20 % (12 fórmulas) | 100 °C 24 h, 2,5 kg | 5 | roble 92,4; robinia 97,3; la mayoría de 34–38 kg/50 bolsas ≈ 78–87 | texto completo |
| Jaramillo y Rodríguez 2001, Cenicafé Avances Técnicos 287 (Colombia) | aserrín de tronco + borra/pulpa de café | bolsas, esterilización larga | 3–5 cosechas | "rentable > 50 %"; "hasta 75 % en condiciones óptimas" | texto completo; es anterior a 2010 pero es la única referencia colombiana citada con la fórmula de EB (seco) |

Referencias que no sirven para este rango (sustrato o base distintos): Gaitán-Hernández et al. 2014, *Braz J Microbiol* 45(2):467 (paja de trigo pasteurizada, EB 66–320 %, 2 oleadas: no es aserrín); Avila et al. 2023, *Braz J Microbiol* 54(4):3137, doi 10.1007/s42770-023-01116-w (bloques de paja de arroz 63 % con 20 % de aserrín, 8,5–45 %, 2 oleadas); Royse y Sánchez 2007, *Bioresour Technol* (solo ganancias de rendimiento en el resumen).

No encontré en la búsqueda web un ensayo revisado por pares de shiitake en bolsa de aserrín en trópico bajo ni en Colombia posterior a 2010. Los datos colombianos son los de Cenicafé (informes técnicos, KB: 57,6 % para L13/T2 y 75,7 % para L4055/T2 esterilizada) y no pude abrir el boletín de 2006 que los contiene. Los 7–35 % de "13 cepas" que cita la KB (fila BE de la tabla de corroboración) son una referencia parcial (P) que no verifiqué.

### Rango que sale de la literatura (bolsa de aserrín de latifoliada + 15–25 % de salvado, base seca)
- **Típico** (1–3 oleadas, bolsas de 1–2 kg, cepa y proceso razonables): **≈ 45–65 %** (Xu, Gao, El Sebaaly, Nabhan, Holgado, Cenicafé).
- **Bueno / óptimo** (4–5 oleadas, bolsas de ≥ 2,5 kg, buena cepa): **≈ 75–95 %** (Moonmoon 76,6; El Sebaaly mezcla 74,1; Cenicafé 75; Zhou 92–97).
- **Bajo** (pasteurización, altitud, cepa o proceso poco adaptados): **≈ 35–50 %** (Holgado 40,6–51,3; Nabhan manzano/arce).
- Sensibilidad fuerte a cepa (diferencias de 10–40 puntos entre cepas en varios artículos), número de oleadas y tamaño de bolsa.

## 3. Conclusión

1. **El rango 30–60 de la KB es demasiado bajo y estrecho para este tipo de sustrato.** La propia KB lo marca "hasta tener datos propios", confianza baja, y lo ancla en un solo dato colombiano (57,6 %) y en 13 cepas no auditadas. Ningún estudio de aserrín suplementado con salvado que revisé da, con 2 o más oleadas, un valor medio por debajo de 45 %; el 60 % (óptimo actual) queda en la mitad de la literatura bien ejecutada, no en el techo.
2. **Los casos del benchmark son correctos en cifra y base.** Los tres de El Sebaaly coinciden exactamente con el artículo y usan la misma base seca. Las etiquetas "denominador sin confirmar", `flushes: null` y "proceso sin confirmar" están desactualizadas y se pueden cerrar con `verification: full_text`. El caso de Zhou se excluyó por un motivo equivocado (no es base fresca distinta).
3. **La comparación no tiene bases distintas, pero sí contextos distintos:** 2 oleadas en bolsa de 1 kg (El Sebaaly) frente a 5 oleadas en 2,5 kg (Zhou), esterilización a 120 °C frente a 100 °C, y cepas distintas de la de Tenjo. Esto explica la dispersión 40–97 %, no un error de denominador.
4. **La subida del error de ~18 a ~37 (33,1 en mi corrida) se debe al rango, pero no solo a él.** Las predicciones están pegadas a la línea base (31,7 / 34,5 / 33,4 con baseline 30 y optimal 60): el modelo da a estas recetas una fracción de ≈ 6–15 % del tramo baseline→optimal. Con un rango 45/85 y las mismas fracciones, las predicciones serían ≈ 47–51 % y el error medio seguiría siendo ≈ 17 (estimación mía; no la ejecuté). Reducirlo exige además revisar los factores del modelo (H-B ya muestra que C/N de roble pesa mucho; dejarlo para otra tarea y vigilar `nameko_balanceado`, que H-B desplaza −18).

## 4. Propuesta

| Parámetro | Actual | Propuesto | Confianza |
|---|---|---|---|
| `eb_baseline` (típico, bolsa de aserrín esterilizada, 2–3 oleadas) | 30 | **45** | media (convergen 5 estudios en 45–65) |
| `eb_optimal` (bien ejecutado, 4–5 oleadas, cepa adecuada) | 60 | **85** | baja-media (depende de 2 estudios con 75–97 y de la cepa) |
| Nota de base | — | EB = setas frescas / sustrato seco; sin ajustar por cepa | — |

Qué cambiar (cuando se decida, no hecho aquí):
- **KB `lentinula_edodes.md`:** fila BE `30–60 % hasta tener datos propios` → `45–85 %`, confianza M-B, con las citas de la tabla de arriba, la base de cálculo y la aclaración de que 45 es "típico" y 85 es "bien ejecutado, ≥ 4 oleadas". Mantener 30–40 % como expectativa para pasteurización/altitud andina (Holgado 40,6–51,3). Después correr `kb-sync` para mantener la app alineada.
- **`substrate-catalog.js` y `species-targets.js`:** `eb_baseline:45, eb_optimal:85` y `kb({ baseline: 45, optimal: 85 }, 'kb_lentinula')`. Si se quiere separar el caso andino/pasteurizado, usar clases como en `OSTREATUS_CLASSES` en lugar de un rango único.
- **`literature-eb-benchmark.json`:** cerrar los campos de El Sebaaly (base seca, 2 oleadas, 120 °C 6 h, cepa 3782, bolsa de 1 kg), anotar la reutilización del control en Nabhan 2025, y reincorporar Zhou a las métricas con `flushes: 5` y proceso 100 °C 24 h (corregir "carbonato" por "cal"). Esto evita que un rango bajo "gane" por exclusión.
- No tratar 92–97 % como meta del piloto de Tenjo: con cepa no identificada (DEC-019), pasteurización o altitud, lo esperable es 40–60 % en las primeras tandas.

## Fuentes
- El Sebaaly et al. 2024, PLoS One 19(11):e0309787: https://pmc.ncbi.nlm.nih.gov/articles/PMC11575786/
- Nabhan et al. 2025, PeerJ 13:e18622: https://pmc.ncbi.nlm.nih.gov/articles/PMC11867041/
- Zhou et al. 2025, Fermentation 11(5):245: https://doi.org/10.3390/fermentation11050245
- Moonmoon et al. 2010, Saudi J Biol Sci: https://pmc.ncbi.nlm.nih.gov/articles/PMC3730944/
- Xu et al. 2020, RSC Adv: https://pubs.rsc.org/en/content/articlehtml/2020/ra/c9ra10405d
- Gao et al. 2020, Sci Rep: https://www.nature.com/articles/s41598-020-58778-x
- Holgado-Rojas et al. 2019, Ecología Aplicada: https://www.redalyc.org/journal/341/34162388003/34162388003.pdf
- Jaramillo-López y Rodríguez-Valencia 2001, Cenicafé AT 287: https://publicaciones.cenicafe.org/index.php/avances_tecnicos/article/view/1807
- Gaitán-Hernández et al. 2014: https://pmc.ncbi.nlm.nih.gov/articles/PMC4166270
- Avila et al. 2023: https://pmc.ncbi.nlm.nih.gov/articles/PMC10689583

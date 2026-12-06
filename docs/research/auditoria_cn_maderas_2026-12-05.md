# Auditoría C, N y C:N de bases leñosas — 2026-12-05

Alcance: 8 insumos de `field-os-simulador/setas-os/substrate-catalog.js` (aserrin_eucalipto, aserrin_pino, aserrin_pino_compostado, aserrin_alamo, aserrin_caucho, guadua, chips_poda_urbana, corteza_molida). No se editó código. La web se consultó con herramientas limitadas: varios PDF (Nature, RSC, BioRes, TNO, Oviedo) devolvieron 403/503 o texto ilegible, así que lo que sigue se marca como **verificado** (leído en el texto) o **de resumen** (extraído por la herramienta de búsqueda o de un fragmento, sin releer la tabla).

## KB (`knowledge_base/`)
No hay C, N ni C:N medidos para estas maderas. Solo aparecen: el informe externo `intake/pellets_maderas_shiitake_colombia_reporte_externo_2026-10-28.md` (C:N de mezclas finales, p. ej. roble ~35–45, aliso ~40; no son C:N de la base, y es un insumo sin verificar) y los datos de retamo (otro material). `docs/research/ingredientes_cn_verificacion_2026-10-09.md` ya anota eucalipto = El Sebaaly (señal, no reemplazo) y que guadua, caucho, etc. no tienen fuente.

## Hallazgos por insumo

### aserrin_eucalipto — actual C 50 / N 0,15 / C:N 350
- El Sebaaly et al. 2024, PLoS One, PMC11575786 (verificado en el texto): *Eucalyptus globulus* C 58,03 %, N 0,27 %, C:N 214,9. Mismo cuadro: roble 53,80/0,48/109,8; arce 56,83/0,25/227,3.
- Método: N por micro-Kjeldahl (proteína cruda/6,25); **C no medido por CHN, sino calculado** como materia orgánica (100 − cenizas)/1,72. Análisis sobre 0,5 kg de aserrín molido **antes de pasteurizar** (sin esterilizar). Humedad 11,19 %; el artículo no declara explícitamente base seca.
- Advertencia: C 58 % es alto frente a análisis elementales de madera (~47–52 %; Forest Research, revisión de análisis directos: pino 49,9 %, rango 47,5–52,5), así que el C:N de 214,9 probablemente está inflado por el método. Con C 50 y N 0,27 saldría ~185.
- Contexto: *E. globulus* es la especie dominante de la Sabana, buena correspondencia. Cambia la receta `kk1c` (28 % de eucalipto).
- **Propuesto: C 58,03 / N 0,27 / C:N 214,9** (consistente con la decisión ya tomada para roble). Confianza **media**; nota: C estimado, rango real plausible 185–215.

### aserrin_pino — actual C 50 / N 0,08 / C:N 600
- No se halló N medido de aserrín de pino (Martínez-Gómez et al. 2022, SEEFOR, DOI 10.15177/seefor.22-08, no reporta N; Chávez-Rosales 2021, BioRes 16(1), tampoco en lo accesible). C 50 está respaldado por la media de 49,9 % para pino (Forest Research, 27 muestras).
- Incoherencia interna: 50/0,08 = 625, no 600.
- **Propuesto: mantener C 50 y N 0,08; corregir C:N a 625** (o dejar 600 si se prefiere). Confianza **baja** (N sin fuente). Es un insumo prohibido en fresco; impacto práctico bajo.

### aserrin_pino_compostado — actual C 40 / N 0,2 / C:N 200
- Sin medición hallada. Zhang et al. 2019 (BioRes 14(4):8058, *Pinus massoniana*) ajustan C:N a ~30 con harina de soya durante el compostaje, lo que no es comparable con compostaje sin aditivos. La cifra depende totalmente del proceso.
- **Propuesto: mantener** (coherente: 40/0,2 = 200). Confianza **baja**; medir el lote propio.

### aserrin_alamo (álamo/sauce) — actual C 45 / N 0,20 / C:N 225
- De resumen de búsqueda (fuentes no identificadas con precisión): *Populus tomentosa* C 47,75 %, N 0,08 % (base seca); material de referencia de álamo híbrido (INL) C ~49,4 %, N bajo límite de detección; tres clones de sauce C 47,4–47,8 %, N 0,1–0,2 %. Un registro Phyllis de chips de álamo híbrido da N 1,0 %/C 44 % (probablemente incluye corteza o follaje).
- Implica C:N de madera limpia entre ~240 y 600; 225 queda en el extremo bajo.
- **Propuesto (si se quiere ajustar): C 47,5 / N 0,15 / C:N 317.** Confianza **baja**; es un punto medio de un rango, no una medición. Alternativa razonable: mantener.

### aserrin_caucho (Hevea) — actual C 49 / N 0,75 / C:N 65
- **Problema con la nota actual.** Sci Rep 2023 (doi:10.1038/s41598-023-40601-y, vía PMC10432537; de resumen, no verificado en tabla): C:N 65,48 con **C 36,7 % (Walkley-Black, carbono orgánico), N 0,56 %**, materia orgánica 63,2 %. Según el resumen, las cifras corresponden al **sustrato completo** (aserrín de caucho + tusa + salvado de arroz 3:1:1), no al aserrín solo; por tanto, no es el C:N del aserrín. Además el catálogo usa C 49 y N 0,75, que no coinciden con 36,7/0,56. Muestras secadas a 80 °C; no se dice si fueron antes o después de esterilizar.
- Medición directa del aserrín puro: Chemical Engineering Transactions 63:547–552 (2018), DOI 10.3303/CET1863092 (leído en el PDF, Tabla 2), analizador CHNS, aserrín de caucho malayo: **C 45,42 %, N 0,2564 %, C:N 177,2** (H 5,72, S 0,15). Sustrato seco para análisis elemental, sin esterilizar (no se detalla; se analizó el insumo antes del ensacado).
- **Propuesto: C 45,4 / N 0,256 / C:N 177.** Confianza **media-baja** (una medición CHNS en una procedencia; el otro estudio sugiere C:N menor pero sobre mezcla). Impacto: lions_mane en Sci Rep rindió mejor con C:N bajo, pero esa cifra era de la mezcla; revisar la nota "verificado" del catálogo.

### guadua — actual C 42 / N 0,35 / C:N 120
- Resumen de búsqueda: ficha TNO/ECN de combustible muestra *Guadua* C ~47,1 %, N ~1 % (base seca, ceniza 6,3 %); lectura de tabla dudosa, no verificada, y N de 1 % parece alto para culmo (probable material con hojas/ramas). Tesis de Oviedo (Ardila) contiene análisis último pero no se pudo abrir (503).
- **Propuesto: mantener.** Confianza **baja**. Si se confirma C 47 con N 0,35, C:N sería 134; no hay evidencia suficiente.

### chips_poda_urbana (sauce/fresno) — actual C 45 / N 0,30 / C:N 150
- Sin dato propio. Madera limpia de sauce/álamo: N 0,08–0,2 %. La poda urbana incluye ramas finas, corteza y hojas, que elevan N (residuos de eucalipto con corteza/ramas: N 0,55 % frente a 0,07 % del fuste; Teagasc, Irlanda). 0,30 % es plausible para ese mezclado.
- **Propuesto: mantener.** Confianza **baja**.

### corteza_molida — actual C 48 / N 0,3 / C:N 160
- Sin dato de corteza específica (especie sin definir). Corteza suele tener más N que madera (ver arriba), 0,3 % plausible, pero no verificado.
- **Propuesto: mantener.** Confianza **baja**.

## Coherencia C:N = C/N en el catálogo actual
eucalipto 50/0,15 = 333 (catálogo 350); pino 50/0,08 = 625 (600); los demás cuadran (pino compostado 200, álamo 225, caucho 65,3, guadua 120, chips 150, corteza 160).

## Tabla resumen

| Insumo | Actual (C / N / C:N) | Propuesto | Fuente | Confianza |
|---|---|---|---|---|
| aserrin_eucalipto | 50 / 0,15 / 350 | 58,03 / 0,27 / 214,9 | El Sebaaly 2024, PLoS One, PMC11575786 (sin esterilizar; C calculado) | Media |
| aserrin_pino | 50 / 0,08 / 600 | 50 / 0,08 / 625 (solo coherencia) | C: Forest Research (media pino 49,9 %); N sin fuente | Baja |
| aserrin_pino_compostado | 40 / 0,2 / 200 | Mantener | Sin evidencia | Baja |
| aserrin_alamo | 45 / 0,20 / 225 | 47,5 / 0,15 / 317 (opcional; o mantener) | Poplar/sauce: INL, clones sauce (de resumen) | Baja |
| aserrin_caucho | 49 / 0,75 / 65 | 45,4 / 0,256 / 177 | CET 63:547 (2018), DOI 10.3303/CET1863092, CHNS aserrín puro; el 65,48 de Sci Rep 2023 es de mezcla | Media-baja |
| guadua | 42 / 0,35 / 120 | Mantener | TNO/ECN (no verificado) | Baja |
| chips_poda_urbana | 45 / 0,30 / 150 | Mantener | Sin dato directo | Baja |
| corteza_molida | 48 / 0,3 / 160 | Mantener | Sin dato directo | Baja |

## Fuentes
- El Sebaaly et al. 2024, PLoS One, https://pmc.ncbi.nlm.nih.gov/articles/PMC11575786/
- Sci Rep 2023 (Hericium en aserrín de caucho/bambú), doi:10.1038/s41598-023-40601-y, https://pmc.ncbi.nlm.nih.gov/articles/PMC10432537
- Chem. Eng. Trans. 63:547–552 (2018), DOI 10.3303/CET1863092, https://www.aidic.it/cet/18/63/092.pdf
- Martínez-Gómez et al. 2022, SEEFOR, DOI 10.15177/seefor.22-08 (sin datos de N)
- Forest Research FCTP004, https://cdn.forestresearch.gov.uk/1993/09/fctp004.pdf
- Zhang et al. 2019, BioResources 14(4):8058 (compostaje de *P. massoniana*)
- Teagasc, base de datos de combustibles de madera de Irlanda (eucalipto)

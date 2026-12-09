# Auditoría KB vs app: bases de carbono (posición 19+) y aireadores — 2026-12-05

Alcance: 18 ids `base_carbono` (slice(18)) + 4 `aireador` de `INGS` en `field-os-simulador/setas-os/substrate-catalog.js`. Solo lectura. No se editó ningún archivo salvo este informe.

## Método y límites
- Consistencia interna: `cn` vs `c/n`. **Ningún id supera 15 %.** El mayor es pulpa_papel (+10 %: cn 200 vs c/n 220); luego follaje_crisantemo (-6 %), tallo_floricultura (-3 %) y el resto ≤2 %.
- Contraparte KB: `knowledge_base/02_substrates/`, `metadata/consumables.yaml` y `docs/research/ingredientes_cn_verificacion_2026-10-09.md` no tienen **ningún valor numérico** de n, c, cn, humedad ni pH para estos 22 ids (solo existencia en inventario: cascarilla de arroz, tallo de girasol). `check_kb_sync.py` no compara ninguno de ellos (0 desajustes reales; los hallazgos son de otros parámetros). La columna "valor KB" es por tanto "sin contraparte" para todos.
- Fuente en el catálogo: solo `cascarilla_coco` y `turba_coco_buferizada` (ficha técnica del usuario/proveedor, Tier 3 comercial) y `hemp_hurds` (nota: sin dato publicado) tienen nota de composición. Las demás no tienen cita; ningún id tiene `compositionStatus` ni `provenance` de composición.
- Literatura: se hicieron 6 búsquedas web (resultados de buscador; **no se abrió el texto completo** de ninguna fuente), así que los veredictos "plausible" y "discrepa" son indicativos, no Tier 1 confirmados. Los enlaces provienen de esos resultados.

## Tabla
Leyenda de veredicto: OK-coherente (interno + dentro de rango publicado), PLAUSIBLE-SIN-CITA (coherente pero sin fuente), SOSPECHOSO, DISCREPA (fuera de rango publicado).

| id | campo | valor app | valor KB | fuente KB (tier) | literatura | veredicto | corrección sugerida |
|---|---|---|---|---|---|---|---|
| tallo_girasol | n / cn | 0.8 / 55 (c 44) | sin contraparte | — | N 0.29 %, C 43.55 %, C:N ≈150 en tallo de girasol, base seca (estudio de análisis elemental de tallos agrícolas; https://dergipark.org.tr/en/download/article-file/587979, n=1, no confirmado en texto completo) | DISCREPA (N ~2.7x mayor en app) | Marcar `n` 0.3–0.8 como no verificado; si se adopta la cifra: n 0.3, cn ≈150. Confirmar con CHN propio (hay stock en consumables.yaml). |
| hemp_hurds | n / cn | 0.5 / 94 (c 47) | sin contraparte; nota catálogo: "valor no verificado" | catálogo (sin tier) | C 45–49 %, N 0.13–0.45 % → C:N ≈100–350 en chènevotte (PMC8348367, https://pmc.ncbi.nlm.nih.gov/articles/PMC8348367). Gandolfi 2013 (BioResources 8(2):2641) no da N total | SOSPECHOSO (n en el extremo alto, cn en el extremo bajo) | n 0.3, cn ≈150 como hipótesis; marcar no verificado. Afecta el filtro `cn > 80` de recipe-optimizer. |
| papel_periodico | n / cn | 0.25 / 170 (c 43) | sin contraparte | — | Extensión: papel/cartón C:N 560 (Cornell, https://compost.css.cornell.edu/feas.study.tab6.html) vs 55 (Hawaii, https://www.ctahr.hawaii.edu/UHMG/downloads/Radovich_Greens_Browns.pdf); fuentes en conflicto, Tier 3 | SOSPECHOSO (rango publicado enorme; N real depende del papel) | Sin corrección numérica defendible; marcar "no verificado" y medir. |
| carton_corrugado | n / cn | 0.13 / 350 (c 45) | sin contraparte | — | Cartón C:N 380 (Hawaii, URL arriba) y 560 (Cornell) | PLAUSIBLE-SIN-CITA (en rango bajo-medio) | Ninguna; citar rango. |
| carton_huevo | n / cn | 0.28 / 150 (c 42) | sin contraparte | — | Sin dato específico hallado | PLAUSIBLE-SIN-CITA (intermedio entre papel y cartón; no verificado) | Marcar no verificado. |
| pulpa_papel | cn vs c/n; moisture | cn 200, n 0.2, c 44 (c/n=220); humedad 50 | sin contraparte | — | Sin dato específico | SOSPECHOSO interno leve (+10 %, <15 %); humedad "tal cual" (pulpa húmeda) mientras la mayoría está en base seca/aire | Alinear: cn 220 (anclando n, c) o n 0.22. Documentar la base de humedad. |
| pseudotallo_platano | moisture | 85 | sin contraparte | — | Pseudotallo fresco ≈93 % de humedad (MS 6.5 %; https://zenodo.org/records/1094110/files/9998963.pdf, vía resultado de búsqueda) | DISCREPA leve (85 vs ~93) | moisture ≈90–93 si es fresco. |
| pseudotallo_platano | n / c / cn | 1.1 / 46 / 42 | sin contraparte | — | N 0.3–2.8 % DS, C:N 21–66 (revisión citada por los resultados; https://energsustainsoc.biomedcentral.com/articles/10.1186/s13705-016-0093-9/tables/2); un estudio da C 43.7, N 0.6 (C:N≈73) | OK-coherente (dentro de rango amplio) | Ninguna; anotar rango. |
| fibra_palma | n / c / cn | 0.7 / 49 / 70 | sin contraparte | — | Raquis de palma (EFB) C:N 45–70 fresco; 82 en otro ensayo (https://connectsci.au/sr/article/54/8/985/46750/Mass-loss-and-release-of-nutrient-from-empty-fruit) | OK-coherente | Ninguna. (Nota: el EB 57.6–64.5 % de bagazo de palma citado en el doc de 2026-10-09 es de otro material: confirmar que "fibra_palma" es EFB y no bagazo de palmito.) |
| tamo_trigo | c | 40 (n 0.4, cn 100) | sin contraparte | — | Paja de trigo C 42.8 %, N 0.45 % (C:N≈95) y C 45.0 %, N 1.06 % (C:N≈42); gran variabilidad (https://bioenergylibrary.inl.gov/content/uploads/36/2024/12/Reference-Materials_Wheat-Straw_AH-20161128.pdf) | OK-coherente (c algo bajo; cn 100 en rango) | c 43 sería más típico; impacto C:N ≈ +7 %. Menor. |
| cascarilla_arroz | n / c / cn | 0.5 / 40 / 80 | sin contraparte (solo inventario) | — | No se halló análisis elemental de cáscara en las búsquedas | PLAUSIBLE-SIN-CITA | Pendiente de cita; sin cambio. |
| cascarilla_coco | n / c / cn / humedad / pH | 0.5 / 47 / 93 / 13 / 6.0 | sin contraparte | ficha técnica proveedor (Tier 3), en `notes` | Ficha: N 0.4–0.6, C 45–48, C:N 75–110, humedad 10–15, pH 5.5–6.5 | OK-coherente con ficha | Ninguna; registrar la ficha como `provenance`. |
| turba_coco_buferizada | n / c / cn / humedad / pH | 0.6 / 46 / 75 / 11 / 6.5 | sin contraparte | ficha técnica proveedor (Tier 3) | Ficha: N 0.5–0.7, C 44–47, C:N 65–85, humedad 10–12, pH 6.2–6.8 | OK-coherente con ficha | Ninguna. |
| cascara_aguacate, tallo_rosa, residuo_clavel | n / c / cn | idénticos 1.0 / 45 / 45 | sin contraparte | — | Ninguna encontrada (las notas del catálogo ya los señalan como placeholders) | SOSPECHOSO (3 materiales sin relación con valores idénticos) | Marcar `compositionStatus` = placeholder; no usar para optimizar C:N hasta medir. Aguacate además lleva cs ostreatus sin evidencia. |
| hoja_platano | n / c / cn | 1.3 / 46 / 35 | sin contraparte | — | Ninguna | SOSPECHOSO (nota: copiado de cáscara de cacao) | Placeholder; medir. |
| follaje_crisantemo | n / c / cn | 1.2 / 45 / 40 (c/n 37.5, -6 %) | sin contraparte | — | Ninguna | PLAUSIBLE-SIN-CITA | Alinear cn 38 o n 1.1. Menor. |
| tallo_floricultura | moisture; n / c / cn | 80; 0.9 / 42 / 48 | sin contraparte | — | Ninguna | SOSPECHOSO de base: humedad 80 (fresco) vs 15–18 en los demás tallos florales | Documentar base; si el cn se midió en seco, la humedad debe declararse "tal cual fresco". |
| heno_pangola | n / c / cn | 0.8 / 48 / 60 | sin contraparte | — | N 0.8 % ≈ 5 % PC; plausible para heno maduro (no verificado en esta corrida) | PLAUSIBLE-SIN-CITA | Pendiente de cita. |
| fique_cabuya | n / c / cn | 0.55 / 44 / 80 | sin contraparte | — | Solo composición lignocelulósica (celulosa 42–57 %, lignina 7–18 %, https://revistas.unal.edu.co/index.php/dyna/article/view/34382); sin N ni C elemental | PLAUSIBLE-SIN-CITA | Sin dato; medir. |
| chips_poda_urbana | n / c / cn | 0.3 / 45 / 150 | sin contraparte | — | Madera mixta; plausible, sin cita | PLAUSIBLE-SIN-CITA | Variable por especie; ok. |
| corteza_molida | n / c / cn | 0.3 / 48 / 160 | sin contraparte | — | No se halló dato de corteza en las búsquedas | PLAUSIBLE-SIN-CITA | La especie de corteza no está definida; cs incluye shiitake/melena/reishi (ver nota cs). |

## Compatibilidad por especie (cs)
No hay casos claramente erróneos. Dudas sin evidencia (no es error probado): `cascara_aguacate` con ostreatus (taninos/persina, sin ensayo), `carton_corrugado` con shiitake y melena (sin evidencia, aceptable como aditivo), `corteza_molida` con shiitake/reishi (depende de la especie de corteza; coníferas resinosas suelen inhibir).

## Lista priorizada por impacto en C:N y EB
1. **tallo_girasol** — n 0.8 vs ~0.3 publicado (n=1): cambia C:N de 55 a ~150; efecto fuerte en cualquier mezcla con girasol (cs incluye eryngii).
2. **hemp_hurds** — n 0.5 y cn 94 en el extremo favorable; literatura sugiere C:N ≥100–350. Alimenta el filtro `cn > 80` de recomendaciones y es el ingrediente más caro ($28.000/kg), así que un C:N sobreestimado también sesga costo/EB.
3. **papel_periodico / carton_huevo / carton_corrugado** — rango publicado 55–560; el valor es una elección, no un dato. Impacto alto porque son bases de C:N elevado (n 0.13–0.28).
4. **Placeholders (cascara_aguacate, tallo_rosa, residuo_clavel, hoja_platano)** — 4 ingredientes con composición copiada; afectan C:N de cualquier mezcla que los use. Deben llevar `compositionStatus` explícito.
5. **Base de humedad inconsistente** (pseudotallo 85, tallo_floricultura 80, pulpa_papel 50 frente a 6–25 en el resto) y pseudotallo 85 vs ~93 publicado: afecta balance de agua y masa seca, no C:N directo.
6. **pulpa_papel** cn 200 vs c/n 220 (+10 %) y **follaje_crisantemo** (-6 %), **tamo_trigo** c 40 vs ~43: ajustes menores (<10 % de C:N).
7. Sin acción: cascarilla_coco, turba_coco_buferizada (coherentes con ficha), fibra_palma, pseudotallo n/c/cn.

Recomendación transversal: ninguno de estos valores tiene respaldo Tier 1 en el KB; el siguiente paso de mayor valor sigue siendo el análisis elemental (CHN/Dumas, base seca) de los 5–10 insumos que la finca usa realmente (ya propuesto en `ingredientes_cn_verificacion_2026-10-09.md` §5). Cualquier cambio de valores en el catálogo debe pasar por `perito:regression` (corpus de campo aún ausente).

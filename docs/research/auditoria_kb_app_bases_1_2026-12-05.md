# Auditoría KB vs app — ingredientes base_carbono (primeras 18) — 2026-12-05

Solo lectura; no se modificó catálogo ni KB. Fuente app: `INGS` en `field-os-simulador/setas-os/substrate-catalog.js`.

## 0. Hallazgos de método

- **KB sin valores numéricos de composición.** `knowledge_base/02_substrates/substrate_library.md` solo da C/N de subproductos de café (pulpa 31, borra 33, aserrín de tallo 47; Cenicafé 2005, Tier 1-2) y composición lignocelulósica de paja/bagazo, sin %N, %C, humedad ni pH. `check_kb_sync.py` no compara INGS (sus 10 desajustes son de especies/KPI, todos "representation"). Por tanto, "valor KB" = "—" salvo indicación; la contraparte real es `docs/research/ingredientes_cn_verificacion_2026-10-09.md` (no es KB, Tier no asignado) y las `notes` del catálogo.
- **Consistencia interna cn vs c/n:** las 18 filas cumplen (desviación máx. +5 % eucalipto 350 vs 333; -4 % pino 600 vs 625). Ninguna supera 15 %.
- **Campos `moisture` y `ph`:** ninguno tiene fuente en app ni KB; son supuestos genéricos (humedad "de almacén" 12 %, pH sin cita). No se verificaron en literatura (bajo impacto en C:N/EB); se marcan "sin fuente".
- **cs:** no se detectaron casos claramente erróneos. Observaciones: `aserrin_pino` cs=[] correcto (terpenos); `aserrin_caucho` cs=[lions_mane] respaldado por Sci Rep 2023; `retamo_espinoso`/`aserrin_alamo` por analogía (declarado en notes). `aserrin_eucalipto` no incluye lions_mane/reishi (omisión, no error). `paja_arroz` incluye nameko/enoki sin cita (plausible, sin fuente).
- Conversión usada: N% = PC%/6.25 (Feedipedia, base seca).

## 1. Tabla (solo se detallan campos con discrepancia, sospecha o cita; el resto en §2)

| id | campo | app | KB | fuente KB (tier) | literatura | veredicto | corrección sugerida |
|---|---|---|---|---|---|---|---|
| bagazo_caña | n | 0.7 | — | ninguna | Feedipedia bagasse: PC 2.0 % MS (0.8–4.9; n=13) → N≈0.32 % (0.13–0.78). https://feedipedia.org/node/718 | **discrepa** (N ~2x alto) | n≈0.3 (c 42 → cn≈130, no 60). Revisar presets que dependan de cn 60 |
| bagazo_caña | moisture | 55 | — | — | Feedipedia "bagasse, fresh" MS 46 % tal cual (humedad ~54 %); bagazo seco 92.5 % MS. https://feedipedia.org/node/11672 | confirmado si es fresco (el 55 % debe leerse como fresco) | Aclarar en notes que es bagazo fresco |
| paja_trigo | n | 0.5 | — | ninguna | Feedipedia wheat straw PC 4.2 % MS (2.6–6.0; n=428) → N≈0.67 (0.42–0.96). https://feedipedia.org/node/60 ; PMC (N 0.62 %, C:N 62.7) https://pmc.ncbi.nlm.nih.gov/articles/PMC7077384/table/t0002 ; USDA/OSU C:N 80 https://agcrops.osu.edu/newsletter/corn-newsletter/nutrient-value-wheat-straw | discrepa leve (N bajo; cn 90 en el extremo alto; rango lit. C:N 45–90) | n≈0.6, cn≈75 (c 45). Impacto moderado |
| paja_cebada | n | 0.5 | — | — | PC ~4 % (≈N 0.64) pequeños cereales comparables (Feedipedia nota; Manitoba https://gov.mb.ca/agriculture/livestock/beef/extending-livestock-feed-supplies-section-three.html, Tier 3) | discrepa leve | n≈0.6, cn≈75 |
| paja_avena | n / cn | 0.6 / 75 | — | — | PC ~4 % → N≈0.64 | confirmado | — |
| paja_arroz | n / c / cn | 0.7 / 46 / 65 | — | — | PMC11774808 Tabla 3: arroz N 0.13–1.58 %, C 37.4–46.1 %; PMC7077384: N 0.62, C 26.9 (C:N 43.6); Feedipedia PC 2–7 %. https://pmc.ncbi.nlm.nih.gov/articles/PMC11774808/table/tbl3 | confirmado (dentro de rango; cn 65 vs 44–70 medido) | Opcional cn 55 (promedio de medidos) |
| paja_arroz | moisture | 12 | — | — | sin fuente | sin fuente | — |
| tusa_maiz | n | 0.7 | — | notes: lit. C:N 39–151 (Wu 2019; Cenicafé) (Tier 2-3) | Feedipedia maize cobs PC 4.4 % → N≈0.70. https://feedipedia.org/node/398 (verificar nodo) | confirmado | — |
| rastrojo_maiz | n | 0.75 | — | verificacion_2026-10-09: "estimado" | Feedipedia stover seco PC 3.9 % → N≈0.62 (fresco 6.8 %→1.09). https://feedipedia.org/node/12874 | confirmado/leve (N 20 % alto vs seco) | n≈0.65, cn≈69 (opcional) |
| kikuyo | n / cn | 1.8 / 25 | — | notes: "placeholder, sin diferenciar" | Feedipedia kikuyu PC 8.5–25.6 % MS → N 1.4–4.1 %; 1.8 % (PC 11) en el extremo bajo = pasto maduro/seco. https://feedipedia.org (Pennisetum clandestinum) | confirmado como plausible (heno maduro); rango muy amplio | Documentar estado fenológico; analizar CHN |
| aserrin_roble | cn / n | 500 / 0.1 | — | notes: El Sebaaly 2024 PMC11575786 (Tier 1, n=1): C 53.8, N 0.48, cn 109.8 | Koziak 2026 (citado en notes weber): roble C 51.8, N 0.234 → cn 221 | **discrepa** (cn 500 sobreestima 2-4x vs ambas medidas) | n≈0.2 (rango 0.1–0.5), cn≈250; 500 sin respaldo |
| aserrin_eucalipto | cn / n | 350 / 0.15 | — | notes: El Sebaaly: C 58.0, N 0.27, cn 214.9 (Tier 1, n=1) | misma fuente | discrepa (cn ~1.6x) | n≈0.25, cn≈215-230. Mejora cn pero sube N de la mezcla |
| aserrin_caucho | cn / n / c | 65 / 0.75 / 49 | — | notes: Sci Rep 2023 doi:10.1038/s41598-023-40601-y cn 65.48 (Tier 1) | n,c derivados, no medidos | confirmado (cn); n/c sin fuente | Marcar compositionStatus='estimated' en n/c |
| aserrin_pino | n / cn | 0.08 / 600 | — | — | Rangos típicos de madera blanda: N 0.05–0.1 %, C:N 300–1000 | sin fuente (plausible); uso prohibido en fresco | — |
| aserrin_pino_compostado | n / c / cn | 0.2 / 40 / 200 | — | — | sin dato; c 40 % es bajo para madera compostada pero coherente con pérdida de C | sin fuente | Marcar estimado |
| aserrin_alamo | n / c / cn | 0.2 / 45 / 225 | — | notes: "no verificado" | Madera latifoliada típica N 0.1–0.3; c 45 bajo vs 47–50 usual | sin fuente | c≈48 → cn 240 (menor prioridad) |
| pellets_weber_hickory | n / c / cn | 0.18 / 49.8 / 276 | — | provenance: Koziak 2026 + Allison 1965 (Tier 1-2), `compositionStatus=estimated` | mezcla ponderada, declarado | confirmado como estimado; no verificado (producto) | — |
| hojarasca | n / cn | 0.9 / 50 | — | notes solo de costo | Hojarasca de bosque típica C:N 40–80; N 0.6–1.2 | sin fuente (plausible) | Marcar estimado |
| retamo_espinoso | n / c / cn | 1.5 / 47 / 32 | — | notes: "heredados, no medidos"; provenance legacy (confianza unknown) | Estimación general (sin cita): follaje de leguminosa arbustiva N 1.5–2.5 %, tallos leñosos ~0.5–1 %; no se halló fuente específica de Ulex europaeus | **sospechoso** (N 1.5 % es de follaje, no de pellet; cn podría ser 50–100) | Medir CHN del lote; hasta entonces compositionStatus='unverified' |
| guadua | n / c / cn | 0.35 / 42 / 120 | — | — | C 43–47 % (fracción de carbono, estudio guadua en rodales, https://scielo.br/j/cflo/a/PGZLVDZGMKq8KdMt4yLtbLc/?lang=en); no se halló N publicado (Madera y Bosques 2014 https://www.redalyc.org/pdf/617/61732072007.pdf sin N visible) | sin fuente para N; c 42 ligeramente bajo (43–47) | c≈45 → cn≈130 |
| todos | moisture, ph | ver app | — | — | sin literatura consultada | sin fuente | Registrar como supuestos de catálogo |

## 2. Resumen por fila (sin discrepancia material)
pellets_weber_hickory, paja_avena, paja_arroz, tusa_maiz, aserrin_caucho (cn) y kikuyo: coherentes o declarados como estimados con cita en notes; no re-verificados (no se repiten fuentes Tier 1 ya citadas).

## 3. Lista priorizada por impacto en C:N de mezcla y EB

1. **aserrin_roble (cn 500, n 0.1):** base más usada para shiitake/lion's mane; dos medidas (cn 110 y ~220) contradicen 500. El N del sustrato (con salvado) y el C:N de mezcla se subestiman; riesgo de recomendar de más suplemento N. Corregir a n≈0.2/cn≈250 o documentar rango.
2. **aserrin_eucalipto (cn 350 vs 215 medido):** mismo efecto, menor magnitud.
3. **bagazo_caña (n 0.7 vs ~0.3):** N sobreestimado 2x; C:N real ~130 vs 60 usado; afecta recetas Pleurotus/shiitake con bagazo (presets y optimizador filtra cn>60).
4. **retamo_espinoso (n 1.5, cn 32):** probable sobrestimación de N; clasificado como base "N-rica"; el optimizador puede preferirlo por C:N bajo. Requiere CHN.
5. **paja_trigo/cebada (n 0.5, cn 90):** N 20-25 % bajo; leve, pero son las bases principales de Pleurotus (cn real ~65–80).
6. **rastrojo_maiz, aserrin_alamo, guadua (c/n menores):** correcciones de 10–20 %.
7. **moisture/ph de las 18 filas:** sin fuente; impacto EB indirecto (humedad afecta masa seca en BE).
8. **Estructural:** el KB no contiene composición de ingredientes; recomendar (con autorización) añadir tabla trazable a `02_substrates` y que `check_kb_sync.py` cubra INGS.

Limitaciones: literatura consultada vía búsqueda web con 1–2 fuentes por valor; Feedipedia da proteína cruda (N=PC/6.25), no N total medido; bagazo/paja varían con origen y madurez.

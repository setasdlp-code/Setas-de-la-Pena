# Auditoría KB–app: suplementos y aditivos de Setas OS — 2026-12-05

Solo lectura (único archivo escrito: este informe). Alcance: roles `suplemento_n`, `suplemento_medio` y `aditivo_*` de `INGS` en `field-os-simulador/setas-os/substrate-catalog.js` (53 ids), más dosis/topes en `perito-scenarios.js`, `simulador-app.jsx` y `substrate-analysis.js`.

## 0. Hallazgo estructural y método

1. **La KB no tiene valores numéricos de %N, %C, C:N, humedad ni pH para ninguno de estos insumos.** `knowledge_base/02_substrates/supplementation.md` solo da dosis típicas. `metadata/substrates.yaml` solo da el mínimo de Ca (0,6 %, paper_006) y la fórmula T2 de café. Por eso la columna «KB» queda «—» casi siempre y no hay contradicción KB↔app que arreglar en la KB; lo que falta es **trazabilidad** (confirmado por `docs/research/ingredientes_cn_verificacion_2026-10-09.md` §4).
2. No se re-verificó lo ya auditado el 2026-10-09 (harina_maiz, rastrojo_maiz, pulpa_cafe, harina_trigo, melaza, salvado_arroz, torta_girasol): ya corregidos, con la nota «estimación sin fuente primaria».
3. Consistencia cn ≈ c/n, calculada sobre el catálogo actual: **ningún ingrediente supera el 15 % de desviación**. El mayor es harina_soya (cn 8 vs c/n 7,4, +8 %), seguido de cascarilla_girasol (25 vs 23,3, +7 %) y borra_cafe (22 vs 23,5, −6 %). Los aditivos minerales tienen c=n=0 y cn=0, que es coherente. **Excepciones de cn:** algas_marinas (cn 13, c 20, n 1,5) es coherente pero es un aditivo con c/n distinto de 0, y melaza es `aditivo_arrancador` (c/n 76 = cn 76, coherente).
4. Alcance de la verificación contra literatura: en esta sesión solo se hicieron 4 búsquedas web. **Los rangos de composición de la columna «literatura» provienen de tablas de composición de piensos (tipo Feedipedia/NRC) recordadas de memoria, no recuperadas ni leídas en esta sesión.** Se marcan «Tier 3 / no verificado» y no deben citarse como evidencia hasta consultar la tabla. Lo que sí se recuperó con URL se señala con ✔.
5. Los textos de la KB no traen fuente con tier para los valores de la app: «fuente KB (tier)» es «—» salvo indicación.

## 1. Tabla de verificación

Leyenda veredicto: OK-plaus = plausible, sin respaldo Tier 1/2; REVISAR = diferencia material respecto al rango esperado; SIN-FUENTE = no verificable; PLACEHOLDER = el propio catálogo lo marca como copiado.

### 1.1 Suplementos (n, c, cn, humedad, pH)

| id | campo | app | KB | fuente KB (tier) | literatura (no verificada salvo ✔) | veredicto | corrección sugerida |
|---|---|---|---|---|---|---|---|
| salvado_trigo | n / c / cn | 2,8 / 45 / 16 | — | — | Proteína 15–17 % MS → N 2,4–2,7; C/N típico 17–21 | OK-plaus (n ligeramente alto) | Dejar; documentar N 2,4–2,7 si se obtiene tabla. Medir en lote real |
| salvado_trigo | humedad / pH | 12 / 6,2 | — | — | 10–13 %; pH de extracto ~6,0–6,5 | OK-plaus | — |
| salvado_arroz | n/c/cn | 2,2/47/21 | — | — | Proteína 12–14 % → N 1,9–2,2 | OK-plaus (ya auditado 10-09) | — |
| salvado_maiz | n/c/cn | 2,2/44/20 | — | — | Salvado de maíz/afrecho: proteína 9–11 % → N 1,4–1,8 (la KB cita C:N 34 para salvado de maíz, Cenicafé paper_006, `substrate_library.md` L153) | **REVISAR** | App cn 20 vs KB cn 34. Proponer n 1,6 / c 44 / cn 28 o ajustar a 34 (n 1,3), con nota; conflicto interno KB-app a decidir por el dueño |
| salvado_avena | n/c/cn | 2,6/39/15 | — | — | Proteína ~15–17 % → N 2,4–2,7; C orgánico ~44–46 | REVISAR (c bajo) | c 39 parece bajo; c 44 → cn 17. Sin fuente |
| cascarilla_soya | n | 2,8 | Master's Mix canónico (`substrate_library.md` L119) sin composición | — | Cáscara de soya (soybean hulls): proteína 11–13 % → N 1,8–2,1; C:N ≈ 22–28 | **REVISAR** | n 2,8/cn 17 parece de harina/torta. Propuesta n 2,0 / c 45 / cn 22 (Tier 3). Afecta Master's Mix y toda receta con >20 % de cascarilla |
| harina_soya | n/c/cn | 7/52/8 | — | — | Harina de soya (44–48 % proteína) → N 7,0–7,7; C ≈ 46–48 | OK-plaus (n); c algo alto | c 52 → 47; cn 8 → 6,7. Impacto menor |
| torta_girasol | n/c/cn | 5/45/9 | — | — | Proteína 30–35 % → N 4,8–5,6 | OK-plaus (ya auditado) | — |
| afrecho_cerveceria | n/c/cn/hum | 4,2/46/11/75 | — | — | Assandri 2021 (Agriculture 11(1), doi:10.3390/agriculture11010002, Tier 2 revisión, ya citada en auditoría 10-09): C:N 7,1–26,5. Humedad fresca 75–80 % | OK-plaus; n 4,2 no verificado | Sin cambio. Humedad OK. Ver advertencia SARE para shiitake ya en notes |
| borra_cafe | n/c/cn/hum | 2,0/47/22/68 | `substrate_library.md` L153: borra C:N 33 (Cenicafé paper_006, Tier 1 local, 1 estudio) | Tier 1 (n=1) | Borra: N 2,0–2,5 %, C 48–55 → C:N 20–25 en otros estudios; paper_006 mide 33 | **REVISAR (conflicto)** | App 22 vs KB 33. No hay error evidente: son dos fuentes. Marcar rango 22–33 y declarar cuál rige; la KB (paper_006) es la fuente local y está en café de zona cafetera |
| pulpa_cafe | n/c/cn/hum | 1,8/45/25/70 | `substrate_library.md` L153: pulpa C:N 31 (paper_006) | Tier 1 (n=1) | — | **REVISAR** | App 25 vs KB 31. Ya hay nota en el catálogo (valor compostado 18–21). Considerar cn 31 (n 1,45 / c 45) para alinear con KB |
| cascara_cafe | n/c/cn | 1,4/45/32 | — | — | Cascarilla/cisco de café: proteína 8–11 % → N 1,3–1,8 | OK-plaus | — |
| cascara_cacao | n/c/cn | 1,3/46/35 | — | — | Cáscara de grano de cacao (shell): proteína 14–18 % → N 2,2–2,9. Mazorca (pod husk): proteína 5–9 % → N 0,8–1,4 | SIN-FUENTE; REVISAR | Aclarar si es mazorca o cáscara de grano; valores solo valen para la mazorca. También duplica valores de hoja_plátano (nota catálogo) |
| pulpa_cacao | n/c/cn/hum | 2,5/45/18/80 | — | — | Mucílago/pulpa fresca: proteína ~5–6 % MS, azúcares altos | PLACEHOLDER (copiado de SMS) | Retirar de `suplemento_n` hasta tener dato; humedad 80 % es plausible |
| cascara_platano | n/c/cn | 1,5/45/30 | — | — | Cáscara de plátano: proteína 6–9 % MS → N 1,0–1,5 | PLACEHOLDER (nota del catálogo) | n 1,0–1,5 es consistente con la estimación; sin fuente |
| bagazo_lulo | n/c/cn/hum | 2/44/22/70 | — | — | Sin dato conocido | SIN-FUENTE | Marcar estimado |
| cascarilla_quinua | n/c/cn | 1,5/45/30 | — | — | Cascarilla/saponinas: puede contener saponinas (antinutriente) | PLACEHOLDER (nota catálogo) | Sin dato; no tratar como base fiable |
| paja_soya | n/c/cn | 1,8/45/25 | — | — | Rastrojo de soya: proteína 4–6 % → N 0,6–1,0 (más bajo que 1,8) | **REVISAR** | n 1,8 parece alto para paja; cn 45–70 más probable. Marcado ya como idéntico a kikuyo (placeholder) |
| rastrojo_frijol | n/c/cn | 1,8/45/25 | — | — | Rastrojo de fríjol: proteína 6–10 % → N 1,0–1,6 | PLACEHOLDER | n 1,3 / cn 35 como primera aproximación (Tier 3) |
| rastrojo_papa | n/c/cn | 1,2/42/35 | — | — | Follaje/rastrojo de papa: proteína 10–15 % verde, menos si seco | SIN-FUENTE | — |
| cascara_papa | n/c/cn/hum | 3/45/15/80 | — | — | Cáscara de papa: proteína 10–15 % MS → N 1,6–2,4 | REVISAR (n alto) | n 2,0 / cn 22 como estimación |
| cascara_arveja | n/c/cn | 1,3/45/35 | `substrate_library`: EB 68,6 % citada de segunda mano | Tier 3 | Vaina de arveja: proteína 8–12 % → N 1,3–1,9 | OK-plaus | — |
| capacho_uchuva | n/c/cn | 1,1/44/40 | — | — | EB 76,1 % P. ostreatus (López-Rodríguez, Univ. Sci.), ya en catálogo | OK-plaus | — |
| cascara_maní | n/c/cn | 1,6/45/28 | — | — | N 1,9 ± 0,1 (micro-Kjeldahl, Rev. Colomb. Biotecnol., citado en auditoría 10-09) | **REVISAR** | n 1,6 → 1,9; cn 28 → 24 (c 45). Es la única con medición colombiana |
| cascarilla_girasol | n/c/cn | 1,8/42/25 | — | — | Cascarilla de girasol: proteína 4–7 % → N 0,7–1,1 | **REVISAR** | n 1,8 parece de torta de girasol; propuesta n 0,9 / c 46 / cn ~50 |
| gallinaza | n/c/cn/hum/pH | 3,5/35/10/20/7,5 | — | — | N 2,5–4,5 %; pH 7,5–8,5; C:N 6–12 | OK-plaus | Aviso: amoníaco, no apta como sustrato primario |
| estierc_gallina_deshid | n/c/cn/hum | 3,5/25/7/8 | — | — | Igual | OK-plaus | — |
| estiercol_equino | n/c/cn/hum | 1,8/45/25/30 | — | — | Estiércol equino: N 0,5–1,5; C:N 20–30; humedad variable | OK-plaus | — |
| sms | n/c/cn/hum | 2,5/45/18/70 | — | — | SMS de Agaricus: N 1,5–2,5; C:N 15–25 | PLACEHOLDER (nota del catálogo) | — |
| lombricompost / vermicompost / compost_maduro | n/c/cn/hum/pH | 3/36/12 · 1,8/27/15 · 2,8/42/15; hum 35 | — | — | Humus de lombriz: N 1,0–2,2; C 20–30; C:N 10–15; compost maduro: N 1,2–2,5, C:N 10–20 | REVISAR (lombricompost n 3) | lombricompost n 3 es alto frente a vermicompost n 1,8 (mismo producto en el mercado local, ver nota de precio). Unificar a ~1,8–2,0 |
| harina_alfalfa | n/c/cn/hum | 2,5/35/14/8 | — | — | Proteína 17–20 % → N 2,7–3,2; C ≈ 43–45 | REVISAR (c bajo) | c 35 → 43; cn 14 → 15–17 |
| pulpa_alfalfa | n/c/cn/hum | 3/33/11/72 | — | — | Pulpa/forraje fresco; ~72 % humedad plausible | REVISAR (c bajo) | c 33 inconsistente con biomasa vegetal (~42–45 %) |
| raices_hidroponicas | n/c/cn/hum | 2,1/29/14/88 | — | — | Mezcla propia; sin dato | SIN-FUENTE | — |
| harina_pescado | n/c/cn/hum | 9,5/38/4/6 | — | — | Proteína 60–68 % → N 9,6–10,9; C ~ 40–45 | OK-plaus | Tope propio «máx 3 %» en notes, no aplicado en `hybridIngredientCaps` (usa supplementation_max) |
| polvo_hueso | n/c/cn/hum | 2,5/28/11/3 | — | — | Harina de hueso cocida al vapor: N 1–4; Ca ~24 %; P ~12 % | OK-plaus; **rol dudoso** | Su función es Ca/P, no N; está en `suplemento_n` y cuenta como suplemento (sube `suppEffectiveP` y el tratamiento térmico). Reclasificar a `aditivo_micronutriente` |
| harina_trigo / harina_maiz | — | 2,4/44/18 · 1,4/46,8/33 | — | — | Ya auditadas 10-09 (Tier 3) | OK-plaus | — |
| algas_marinas | n/c/cn | 1,5/20/13 | — | — | Algas pardas secas: N 1–2,5; C ~ 25–32 | OK-plaus (c algo bajo) | Rol `aditivo_micronutriente`, cap 5 % |

### 1.2 Aditivos (pH, humedad, nutrientes)

| id | campo | app | KB | fuente KB (tier) | literatura | veredicto | corrección sugerida |
|---|---|---|---|---|---|---|---|
| carbonato_calcio | pH 9,5 / hum 0 / n,c,cn 0 | 9,5 | pH: «eleva y amortigua el pH»; sin cifra | `supplementation.md` (Tier 2 — Stamets/Cotter/Zied; Tier 1 local paper_006 para Ca mín) | pH de suspensión saturada ~9,0–9,5 (tablas químicas). Es un pH de suspensión, no del sustrato | OK-plaus | Documentar que 9,5 es de suspensión saturada, como ya hace cal_hidratada |
| cal_hidratada | pH 12,4 | 12,4 | Monte Jongas 1 % base seca (`shiitake_pellets_microlote_receta_v1.md`); conflicto SH10: pH 9,8–10,5 (modelado) | externo, Tier 3 | Li et al. 2023, Front. Microbiol. 14:1290180 ✔ (80 % Quercus + 19 % salvado + 1 % sacarosa; cal 0/1/3/5 %; sin datos de rendimiento recuperados) | OK-plaus (pH de solución saturada, ya anotado) | Costo copiado del carbonato: cotizar |
| yeso | pH 7 | 7 | «casi neutro» (corrección 2026-11-28) | `supplementation.md` | CaSO₄·2H₂O: pH de suspensión ~6,5–7,5 | OK | — |
| sulfato_magnesio | pH 7 | 7 | — | — | MgSO₄·7H₂O al 5 %: pH 5,0–8,0 | OK-plaus | — |
| melaza | n/c/cn/hum/pH | 0,5/38/76/25/5,5 | — | — | Melaza de caña: proteína 3–4 % → N 0,5–0,6; C ~ 33–38; humedad 20–27 % ; pH 5,0–6,0 | OK-plaus (ya auditado) | Función real: azúcares/arrancador, no N ni «C:N»; ver §2.2 |
| ceniza_vegetal | pH 11 / hum 0 | 11 | — | — | Ceniza de madera: pH 10–13; muy variable (CaCO₃ 25–45 %, K₂O 3–10 %); higroscópica, húmeda en campo | OK-plaus (pH); humedad 0 optimista | Variabilidad alta por fuente; sin medir su pH real, tratarla como incertidumbre |
| zeolita | pH 7,2 / cra 5 | 7,2 | — | — | Clinoptilolita: pH 7–8; CIC alta. Estudio P. pulmonarius con cal+zeolita+yeso (ver §2) | OK-plaus | — |
| cascarilla_huevo_molida | pH 8,8 / hum 2 / n,c 0 | 8,8 | — | — | Cáscara de huevo: ~94–96 % CaCO₃, ~3 % matriz orgánica proteica (N ≈ 0,5–1 %); pH molida en agua ~8–9 | OK-plaus; n=0 despreciable | Pequeña subestimación de N (≈0,02 pp a 3 %) |
| tiamina | pH 7 | 7 | — | — | Clorhidrato de tiamina: solución 1 % pH ~3,0–3,7 | REVISAR (irrelevante a dosis ppm) | Cap 5 % es absurdo (ver §2) |

## 2. Dosis y topes

### 2.1 Lo que hace la app

- `perito-scenarios.js`: `calOpts = [0, 3]`, es decir, el generador siembra recetas con **3 % de carbonato** (L353). La KB documenta 0,5–1 % (`supplementation.md`, L52 y L68) y 1 % en la tabla de fallos.
- `simulador-app.jsx` (`hybridRoleCaps`/`hybridIngredientCaps`, L2290–2310): `aditivo_ph` 8 %, `aditivo_estructura` 15 %, `aditivo_micronutriente` 5 %, aireador 30 %, `suplemento_n/medio` = `supplementation_max` de la especie (20 % por defecto). **El tope se aplica por ingrediente** (cada ingrediente del rol hasta 8 %) además del tope del rol.
- `substrate-analysis.js` L64: `suppEffectiveP = suppP + 0,6·suppMedP`; `species-targets.js` L10 la repite como `SUPPLEMENT_WEIGHT`.

### 2.2 Tope recomendado por aditivo (propuesta, no aplicada)

Las dosis de la KB (Tier 2 libros de cultivo + paper_006 para el mínimo de Ca) son la única base que debe regir; la literatura recuperada es más débil.

| aditivo | tope en app | tope recomendado | fuente | evidencia |
|---|---|---|---|---|
| carbonato_calcio | 8 % (rol aditivo_ph); semilla 3 % | **1 %** (rango 0,5–1 %) | KB `supplementation.md` (Stamets 2000, Cotter 2014, Zied 2017; Tier 2). Búsqueda: estudio de eucalipto con CaCO₃ 1 % «efectos positivos más consistentes» frente a yeso (MDPI Agronomy, página 2073-4395/16/5/509, **solo snippet, no leído**) | Tier 2; 3 % de la app no tiene respaldo; ni 8 % |
| yeso | 15 % (aditivo_estructura) | **2 %** (rango 1–2 %); alerta ≥5 % | KB (Tier 2). P. ostreatus: yeso 10 % **redujo** el rendimiento total y 5 % no lo afectó (resultado de búsqueda, estudio sobre yeso/pómez; no leído: ver URL PMC7407021 o PMC6059135 por confirmar) | Tier 2 (KB) + 1 estudio sin leer; 15 % es contradictorio con 10 % ya dañino |
| cal_hidratada | 8 % | **1 %** (shiitake); explorar hasta 3 % solo con medición de pH | KB: Monte Jongas 1 % base seca (Tier 3 externo); Li et al. 2023 (Front. Microbiol. 14:1290180, doi 10.3389/fmicb.2023.1290180 ✔) ensaya 1/3/5 % con 80 % Quercus + 19 % salvado; 2 % para P. ostreatus citado en ese artículo como antecedente. Sin yields recuperados | Tier 3; compatible solo con shiitake (ya así en `cs`) |
| ceniza_vegetal | 8 % | **≤2 %** hasta medir pH de la ceniza real | Sin fuente de dosis recuperada en esta sesión | Hipótesis (Tier 3); pH 10–13 y composición variable |
| cascarilla_huevo_molida | 8 % | **≤1 %** (como sustituto de CaCO₃ equivalente) | Se comporta como CaCO₃ (~95 %); sin estudio de dosis recuperado | Hipótesis; equivalencia química |
| zeolita | 15 % | **≤5 %** | P. pulmonarius con aserrín tratado con cal, zeolita y yeso: zeolita dio el mejor rendimiento (62,4 ± 9,7 g/flush) (resultado de búsqueda; dosis no vista; no leído) | Hipótesis; dosis sin confirmar |
| sulfato_magnesio | 5 % | **≤0,5 %** (propuesta conservadora) | Sin fuente de dosis recuperada | Sin fuente; 5 % excede por 10× cualquier uso de micronutriente típico |
| melaza | no está en roles de cap de aditivos (`aditivo_arrancador` no tiene tope en `hybridRoleCaps`) | **≤2 %** (rango 0,6–1,2 % de sacarosa en shiitake) | Royse, Bahler & Bahler 1990, Appl. Environ. Microbiol. ✔ (sacarosa 0,6–1,2 % del peso seco → +11–20 % rendimiento, sobre todo primer flush; no es melaza) | Tier 1 para sacarosa, extrapolación para melaza |
| tiamina | 5 % | **0,001–0,01 %** (ppm) | Sin fuente recuperada | Sin fuente; 5 % de tiamina a 120 000 COP/kg es inviable |
| algas_marinas | 5 % | **≤2 %** | Sin fuente | Hipótesis |
| polvo_hueso | = supplementation_max | **≤2 %** y reclasificar | Sin fuente | Hipótesis |

**Brecha estructural:** `hybridRoleCaps` no tiene entrada para `aditivo_arrancador`. Un rol sin tope puede dejar a la melaza sin límite en el optimizador; verificar en `recipe-optimizer.js`.

### 2.3 Regla de suplementación efectiva (suplemento_medio ponderado 0,6)

- **No tiene base en la KB ni en literatura recuperada.** El 0,6 aparece en código (`substrate-analysis.js`, `species-targets.js`) y en una etiqueta de UI («los suplementos medios cuentan al 60 %», `simulador-app.js` L4890) sin cita. La KB (`supplementation.md`) no menciona ponderar por rol; dice que el umbral de esterilización es una elección del proyecto (DEC-013), no un umbral universal.
- **Coincidencia accidental:** el «0,6» de la KB es el *mínimo de Ca 0,6 %* (paper_006), una magnitud distinta. Riesgo de confusión.
- **Efecto:** `suppEffectiveP` gobierna `calcTreatment` (umbral 20 % → autoclave, `formulation-consistency.test.js` L87–88), `scoring.js` y `perito-advisor.js`. Un material marcado `suplemento_medio` (p. ej. cascarilla de café o paja de soya al 30 %) cuenta como 18 % y evita el umbral de autoclave. Con shiitake ya esterilizado por DEC-013 no cambia; con Pleurotus pasteurizado, **un error de 0,6 vs 1 desplaza la decisión de tratamiento térmico**.
- **Recomendación:** documentar el 0,6 como heurística del proyecto (Tier 3/hipótesis) en la KB con una DEC, o reemplazarlo por criterio basado en N disponible (p. ej. contribución al N total). Mientras tanto, no presentarlo en UI como regla científica. Es un cambio de setpoint de la app; requiere autorización según `knowledge_base/AGENTS.md`.

## 3. Lista priorizada

1. **Tope de aditivos excesivo** (alto riesgo agronómico): `aditivo_ph` 8 % y `aditivo_estructura` 15 % (y 5 % en micronutriente, incluida tiamina) frente a KB 0,5–2 %. Yeso 10 % ya perjudica en un estudio de P. ostreatus. Bajar topes **por ingrediente** (tabla 2.2).
2. **Semillas del generador con 3 % de CaCO₃** frente a KB 0,5–1 %: cambiar `calOpts` a `[0, 1]` (o `[0, 0.6, 1]`). Requiere correr `perito-regression` y `kb-sync`.
3. **Regla 0,6 de suplemento_medio sin base**: documentar como heurística con DEC o retirar; ver 2.3.
4. **cascarilla_soya n 2,8 / cn 17**: parece valor de harina; propuesta n 2,0 / cn 22. Afecta Master's Mix.
5. **Conflictos app↔KB de cn en café y salvado de maíz**: borra 22 vs 33, pulpa 25 vs 31, salvado_maiz 20 vs 34 (paper_006, Tier 1 local). Elegir qué rige.
6. **Valores sospechosos de n/c** (Tier 3, de memoria): paja_soya, cascarilla_girasol, cascara_papa, harina_alfalfa y pulpa_alfalfa (c bajo), lombricompost (n 3 vs vermicompost 1,8), cascara_maní (n 1,6 vs medición 1,9).
7. **polvo_hueso en `suplemento_n`**: su función es Ca/P; reclasificar para no inflar suplementación efectiva.
8. **Rol `aditivo_arrancador` sin tope** en `hybridRoleCaps`; melaza ≤2 %.
9. **Placeholders** (pulpa_cacao, cascara_platano, cascarilla_quinua, sms, rastrojo_frijol): mantener marcados; no deben decidir recetas.
10. **Trazabilidad**: ninguna composición de estos insumos está en la KB. Lo más rentable sigue siendo análisis elemental (CHN) de los 5–10 insumos reales de la finca (ver `ingredientes_cn_verificacion_2026-10-09.md` §5).

## 4. Limitaciones

- Solo 4 búsquedas web; las cifras de composición de la tabla 1 son de memoria (Tier 3) y no se leyeron los artículos enlazados. Las URL recuperadas: https://www.frontiersin.org/articles/10.3389/fmicb.2023.1290180/full (Li 2023, cal hidratada), https://pmc.ncbi.nlm.nih.gov/articles/PMC11575786 (El Sebaaly 2024, ya usada), https://www.mdpi.com/2073-4395/16/5/509 (CaCO₃ 1 % vs yeso, snippet), https://pmc.ncbi.nlm.nih.gov/articles/PMC7407021 y https://pmc.ncbi.nlm.nih.gov/articles/PMC6059135 (yeso/pómez y SMS en P. ostreatus, snippets).
- No encontrado en revisión por pares: dosis de ceniza, cascarilla de huevo, sulfato de magnesio, zeolita y melaza para Pleurotus/Lentinula. Quedan como hipótesis hasta leer fuentes.
- No se editó la KB ni la app.

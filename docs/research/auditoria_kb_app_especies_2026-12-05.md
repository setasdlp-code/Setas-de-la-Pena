# Auditoría KB vs app: parámetros por especie (SPP + species-targets) — 2026-12-05

Solo lectura. Alcance: `SPP` en `field-os-simulador/setas-os/substrate-catalog.js` (9 especies), overrides en `species-targets.js`, contraparte en `knowledge_base/01_species/` y `02_substrates/`.

## Método y límites

- `scripts/quality/check_kb_sync.py` no compara cn/n/pH/humedad/EB/suplementación/spawn de `SPP`; solo compara CO2, BE de sustratos, KPI y extracción. Por eso la columna "valor KB" sale de leer las fichas, no del script. Los 10 "value mismatch" del script son todos de tipo `[representation]` (punto dentro de rango) y no afectan a este informe.
- Tiers: los de la KB se citan tal como están en sus fichas. "Lit." = lo que encontré en esta auditoría. Leí texto completo (WebFetch) de Bellettini 2019, Li 2024, Han 2024, Lu 2024 y Chutimanukul 2023. Las demás citas vienen de resúmenes de búsqueda (no leí el texto completo) y se marcan **(snippet)**.
- BE = masa fresca / masa seca inicial x 100. Varios trabajos no declaran el denominador; se anota.
- Limitación de Bellettini 2019: el fetch cubrió solo los primeros 100 000 de 175 724 caracteres.
- No se usa "óptimo" salvo cuando es el nombre del campo de la app (`cn_optimal`, `eb_optimal`) o una cita textual del autor.

## Hallazgos transversales

1. **Ninguno de los 9 valores `eb_baseline` / `eb_optimal` tiene fuente en la KB.** En `species-targets.js` todos los campos `eb` salen como `legacy_unverified`, tier `unverified`. Solo `cn`, `nPct`, `moisture`, `supplementationMaxPct` de eryngii, ostreatus (gris y blanco), enoki (cn) y reishi (pH, humedad) tienen registro con cita.
2. **Tres especies no tienen ficha en la KB:** enoki, nameko y P. ostreatus var. blanco (`Pleurotus florida`). Ficha de P. ostreatus existe, pero cubre gris. Enoki y nameko aparecen solo en `multispecies_source_map_2026-08-03.md` (book_007, "biblioteca exploratoria, no plan de producción") y en `DECISIONS.md` (nameko con `requires_sterilization`).
3. **Inconsistencia interna app vs KB en `requires_sterilization`:** `p_eryngii` no lleva la bandera, pero su nota en `SPP` dice "Requiere esterilización" y la ficha KB dice "Autoclave estricto". `DECISIONS.md` (L546) lista como bloqueadas shiitake, melena, reishi y nameko, no eryngii. Enoki tampoco la lleva, aunque Han 2024 esteriliza botellas a 121 °C 2 h.
4. **La KB ya reconoce discrepancias que la app no ha absorbido** (fichas con "Sin cambio en la app por baja confianza"): BE de melena [80,120], de shiitake [40,70], de djamor 80–130/130 y de reishi 40. Aquí se extienden a los `eb_*` de `SPP`.

## Tabla por especie y parámetro

Convención de veredicto: **confirmado** (KB y/o literatura respaldan el valor), **discrepa** (KB o literatura contradicen), **sin fuente** (ni KB ni literatura encontrada lo respaldan). Dentro de una celda puede haber matiz.

### P. ostreatus gris (`p_ostreatus_gris`) — KB: `pleurotus_ostreatus.md`

| Parámetro | App | KB | Fuente KB (tier) | Literatura | Veredicto | Corrección sugerida |
|---|---|---|---|---|---|---|
| C:N | 25–50, ideal 35 (SPP y species-targets, clase `bag_supplemented`) | Bolsa suplementada 25–50; paja sin suplementar 50–100 | Bellettini 2019 (revisión; KB: ★★★) | Bellettini 2019 (https://pmc.ncbi.nlm.nih.gov/articles/PMC6486501/, §2.3, citando Eira 2003): natural >100:1; **residuos agroindustriales 50–100:1; paja y residuos 25–50:1**. La revisión no separa "suplementado/sin suplementar". | **discrepa (atribución)**: el rango numérico existe, pero el mapeo de la KB (paja sin suplementar = 50–100; bolsa suplementada = 25–50) no es lo que dice el texto leído. El "ideal 35" no está en la fuente | Reetiquetar la tabla de la KB al texto de Bellettini; marcar "ideal 35/80" como valor de trabajo (juicio) |
| N (%) | 0.8–1.5 (targets, bolsa); SPP legacy 0.8–2.0, ideal 1.4 | 0.8–1.5 (bolsa), 0.4–1.5 (paja); inhibición >1.5 % | Bellettini 2019; KB marca ★★ para N | Bellettini §2.2 (citando Silva 2007): ≥1.5 % N base seca inhibió P. ostreatus. Los rangos inferiores no están en el texto leído; `ingredientes_cn_verificacion_2026-10-09.md` marca como refutado el "rango de N tolerable de Bellettini" | **confirmado** el tope 1.5; **sin fuente** los mínimos 0.4/0.8 e ideales 1.2/1.4. SPP legacy max 2.0 supera el umbral de inhibición | Quitar el max 2.0 legacy (el override ya lo evita en bolsa; no así si resolviera `fallback`) |
| pH | 6.0–7.5 | no documentado en la ficha | — | Bellettini §2.4 (citando Kalmis 2008): "between 6.5 and 7.0" para micelio y fructificación; rango tolerado 4.0–7.0 | **sin fuente en KB**; literatura confirma parcialmente (6.5–7.0 dentro; 7.5 y 6.0 sin respaldo directo) | Añadir pH a la ficha con cita; estrechar o declarar 6.0–7.5 como `legacy_unverified` |
| Humedad ideal | 65 % | no en ficha (solo FC genérica en `substrate_library.md`) | — | Bellettini §2.5: 50–75 % (Chang & Miles 2004); >70 % favorece moho | **confirmado** (dentro de rango); sin cita directa en KB | Citar Bellettini en ficha |
| eb_baseline / eb_optimal | 90 / 130 | Paja de trigo 80–130 %; serrín suplementado 80–120 %; bagazo 70–100 % | Libros técnicos / "literatura internacional" (KB: no son metas, sin medición local); ficha dice ★★★ solo para parámetros ambientales | Bellettini §2.2 y §3.5: 83 % (P. sajor-caju, maíz + 10 % salvado, Dias 2003); 5.4–9.1 % (paja de trigo sola, Owaid 2015). Snippets: paja de trigo ≈86 %, pastos braquiaria 124 % **(snippet, Springer s11274-016-2152-y)** | **sin fuente** como baseline; el rango 80–130 no es contradictorio pero es un techo de literatura, no una línea base; la dispersión publicada llega a 5–9 % sin suplementar | Tratar 90 como hipótesis; derivar baseline de lotes propios (ADR-0004 / perito-regression) |
| supplementation_max | 20 % | 10–20 % salvado (`supplementation.md`) | Tabla de KB sin cita primaria | Bellettini §2.2: BE crece con salvado hasta 45 % en cebada (Wang 2001); §2.6 "no debe ser alto" (Fanadzo 2010). Snippet: 10–20 % mejora BE, 8 y 18 % más contaminación en un ensayo de tallo de maíz **(snippet)** | **sin fuente directa**; rango plausible, dirección de literatura inconsistente | Documentar 20 % como tope operativo conservador (juicio), no como límite biológico |
| spawn_rate | 8 % | no en ficha | — | Bellettini §2.8: no exceder 10 %; práctica 7–10 % (Eira 2003; Oei 2005); Smita 2011 mejor BE a 8 %, sin diferencia 6–10 % | **confirmado** (Tier 2 revisión) | Añadir a ficha con cita; precisar base (húmeda vs seca) |
| temp_fruit | 12–22 °C | 13–24 °C (rango comercial 15–20/22); conflicto señalado | Tier 2 libros + Tier 3 divulgativo | no buscado | **discrepa levemente** (12 vs 13; 22 vs 24) | Alinear a 13–24 con la advertencia de conflicto de la KB |
| requires_sterilization | ausente (false) | pasteurización paja; bolsa suplementada → autoclave | KB | — | **coherente** | — |

### P. ostreatus blanco (`p_ostreatus_blanco`, "P. florida") — sin ficha KB

| Parámetro | App | KB | Fuente KB (tier) | Literatura | Veredicto | Corrección sugerida |
|---|---|---|---|---|---|---|
| C:N, N | 25–45 / 1.0–2.0 (SPP); targets reusan clase de ostreatus (25–50, 0.8–1.5) | sin ficha | — | Mismas de Bellettini que para gris | **sin fuente propia**; los targets heredan los de gris | Crear ficha o declarar que usa la de ostreatus; N max 2.0 SPP supera 1.5 |
| pH | 6.0–7.0 | — | — | Bellettini: 6.5–7.0 | **sin fuente** (consistente con rango) | — |
| humedad | 65 | — | — | 50–75 (Bellettini) | confirmado en rango | — |
| eb_baseline / eb_optimal | 80 / 120 | — | — | — | **sin fuente** | marcar legacy |
| supplementation_max / spawn_rate | 18 / 8 | — | — | spawn 7–10 % (Bellettini) | spawn confirmado; 18 % **sin fuente** (valor distinto a gris sin motivo documentado) | Igualar o justificar |
| temp_fruit | 14–20 °C | — | — | — | sin fuente | — |
| Nomenclatura | `scientific: Pleurotus florida` | KB: «Orellana» = P. ostreatus y P. pulmonarius (Catálogo de Hongos de Colombia) | — | — | **posible discrepancia taxonómica** (no verificada en esta auditoría) | Revisar nombre científico |

### P. djamor (`p_djamor_rosa`) — KB: `pleurotus_djamor.md`

| Parámetro | App | KB | Fuente KB (tier) | Literatura | Veredicto | Corrección sugerida |
|---|---|---|---|---|---|---|
| C:N | 30–50, ideal 40 | no documentado | — | no encontré dato primario | **sin fuente** | marcar legacy |
| N | 0.8–1.8, ideal 1.2 | — | — | N de la ficha: urea 0.5 % dio BE 75.11 % (snippet, DMRP-205, ICAR; https://katalog.lib.cas.cz/KNAV/EdsRecord/edsair,edsair.doi...........2c0a5a2ddcb1345c566767bc24a88aa5) **(snippet)** | **sin fuente** | — |
| pH | 5.5–6.5 | pH 7,0 | Boletín ICAR-DMR (KB: dato de boletín, sin diseño experimental) | — | **discrepa** (app 5.5–6.5 vs KB 7.0 del boletín) | Resolver con medición; no cambiar sin fuente |
| humedad | 67 % | — | — | — | sin fuente | — |
| eb_baseline / eb_optimal | 70 / 110 | BE 35–75 %, setpoint 50 %; 24–31 % (Zurbano 2017), 44–46 % paja de trigo, 75 % con urea; 80–100 solo en boletín ICAR; "130 % no tiene fuente" | Tier A/B, confianza M-B (corroboración 2026-10; snippets, referencias P/K no auditadas) | Búsqueda: 75.11 % con 0.5 % urea sobre paja de trigo **(snippet)**; paja de trigo rindió más que mezcla paja:aserrín (941 vs 628 g/bolsa) **(snippet, ICAR, https://epubs.icar.org.in/index.php/MR/article/view/116503)** | **discrepa**: app `eb_optimal` 110 > techo KB 75 % (y ≥ al de la literatura hallada); `eb_baseline` 70 ≈ techo de la KB | Bajar a rango KB (35–75; baseline 50) cuando se apruebe; la KB ya lo dice y la app no lo absorbió |
| supplementation_max | 15 % | — | — | 0.5 % urea mejoró BE (snippet) | sin fuente | — |
| spawn_rate | 7 % | 3 % del sustrato húmedo o 10 % del seco | Boletín ICAR | — | **discrepa o define base distinta**: 7 % no está en ninguna de las dos bases de la KB | Declarar base (húmeda/seca) y convertir |
| temp_fruit | 20–28 °C | fruct. 22–30 °C, mínimo operativo 20 | Salmones 2017 (K), Root Lab (C) | — | **discrepa leve** (28 vs 30) | Alinear a 22–30 |
| requires_sterilization | ausente | — | — | — | coherente con pasteurización en paja | — |

### P. eryngii (`p_eryngii`) — KB: `pleurotus_eryngii.md`

| Parámetro | App | KB | Fuente KB (tier) | Literatura | Veredicto | Corrección sugerida |
|---|---|---|---|---|---|---|
| C:N | SPP: 40–65, ideal 50; **targets (activo)**: 25–40, ideal 28 | 25–40 en mezcla suplementada; Li 2024 midió 25.5 (control) y 28.6 (mejor) | Li 2024 (Tier 1 primario) | Li 2024 (https://pmc.ncbi.nlm.nih.gov/articles/PMC11123215/, Tabla 1): C:N 25.28–28.58; BE 74.0 % (control) – 86.6 % (Y1, 21 % polvo de hoja de ginkgo). C:N 25–29 es lo medido; **no hay ensayo de 40** | **confirmado** el valor de 25–29; **sin fuente** el techo de 40 y el ideal 28 como "ideal" (es el valor del mejor tratamiento de un estudio único). SPP legacy 40–65 contradice KB y queda enmascarado por el override | Actualizar SPP legacy a 25–40 para que no diverja del override |
| N | 1.2–1.8, ideal 1.7 (targets, "medium" citando Li 2024); SPP legacy 0.8–1.6, ideal 1.2 | 1.2–1.8 % | Li 2024 | Li 2024: **el artículo no reporta contenido de N**, solo C:N (según fetch) | **discrepa**: el rango de N citado a Li 2024 no está en el artículo; es derivación interna | Cambiar tier de "medium" a "unverified" o citar la fuente del N; verificar con tabla suplementaria |
| humedad | 63 % (SPP); targets 63–68, ideal 65 | 63–66 % en fórmulas | libros + Li | Li 2024: 65 %. Bellettini §2.5: 65–68 % para P. eryngii | **confirmado** (targets); SPP legacy 63 queda al borde | — |
| supplementation_max | SPP 25; **targets 55** | "hasta ~55 % en bolsa esterilizada" | Li 2024 | Li 2024: los componentes no-base suman ≈54 % (salvado 18.4 + maíz 6.8 + soya 8.2 + polvo ginkgo 21) | **discrepa internamente** (25 vs 55) y 55 no es un tope probado: es la suma de la formulación ensayada con mejor BE | Reetiquetar 55 como "valor de la formulación Li 2024", no como máximo tolerado |
| eb_baseline / eb_optimal | 60 / 90 | 85–110 % citado sin validar; Li 2024 midió 74–87 %; Fórmula B 75–100 sin fuente | KB reconoce "sin validar" | Li 2024: 74.0–86.6 % (consistente con 90). Snippets: 73.5 % en aserrín (Bangladesh) y 17–45 % en roble + salvado (Turquía) **(snippets)** | **parcialmente confirmado**: `eb_optimal` 90 ≈ máximo medido en Li; `eb_baseline` 60 sin fuente. Dispersión publicada amplia (17–87) | Mantener 90 como techo medido, no "óptimo"; baseline sin fuente |
| spawn_rate | 5 % | no en ficha | — | Li 2024: no reporta tasa; snippet 2024 (Chandrashekara y Pandey): 5 % rindió menos que dosis mayor **(snippet)** | **sin fuente** | — |
| pH | 5.5–7.0 | — | — | Li 2024: no reporta pH | sin fuente | — |
| requires_sterilization | **ausente** | "Autoclave estricto" | KB | — | **discrepa** | Añadir bandera si se confirma la política (decisión de Sebastián; toca `scoring.js`) |
| temp_fruit | 12–18 °C | 14–16 (partida), 13–17 literatura | Tier 2 | — | compatible | — |

### Shiitake (`shiitake`) — KB: `lentinula_edodes.md`, `02_substrates/`

| Parámetro | App | KB | Fuente KB (tier) | Literatura | Veredicto | Corrección sugerida |
|---|---|---|---|---|---|---|
| C:N | 35–70, ideal 50 | "No hay C:N óptimo único"; informe externo propone 20–40:1 (no confirmado) | KB sin rango | Lebanese study (El Sebaaly 2024, https://pmc.ncbi.nlm.nih.gov/articles/PMC11575786): C:N de roble 109.8, eucalipto 214.9 (materia prima); mejor mezcla EUC-OS-WB 400-400-200 con BE 74.1 % **(snippet)**. Snippet de otro trabajo: C:N bajo reduce rendimiento **(snippet)** | **sin fuente** | marcar legacy; no hay evidencia para el ideal 50 |
| N / pH | 0.6–1.2 / 5.0–6.0 | informe externo pH 5.0–6.5 (generalización no demostrada); pH 5.5–6.0 de la guía Monte Jongas "debe verificarse" | KB: low | snippet: control con pH natural, 4.5 ± 0.5 tras colonización | **sin fuente** | medir pH antes/después de esterilizar |
| humedad | 60 % | FC 62.5 % (receta); informe externo 55–65 % (definición ambigua) | KB, confianza baja | — | **discrepa leve** (60 vs 62.5) y base no definida | Declarar base |
| eb_baseline / eb_optimal | 50 / 100 | BE 30–60 % hasta tener datos propios; Cenicafé 57.6 %; 13 cepas 7–35 %; campo Perú 40.6–51.3 % | Tier B, confianza B | Snippets: 74.1 % (mezclas de aserrín + 20 % salvado, Líbano), 97.26 % (black locust + 20 % salvado, 2025) **(snippets)**; Chutimanukul no aplica. Informe interno 2026-11-10: cifras de 88–123 % **no verificadas** | **discrepa**: `eb_optimal` 100 y rango KPI [40,70] superan el techo de la KB (60) sin datos propios; `eb_baseline` 50 cae dentro | Alinear a "30–60 % hasta datos propios" (la KB ya lo recomienda) |
| supplementation_max | 20 % | madera dura + 10–20 % salvado (referencia) | KB (Tier 2) | snippets: 20 % salvado en las mejores mezclas | **confirmado** como práctica; no como tope biológico | — |
| spawn_rate | 5 % | **sin tasa aprobada**; paper_006 3.6 % comercial, 5–7.5 % propio; base por confirmar | KB | — | **discrepa o sin fuente** (5 % dentro del rango de paper_006, pero la KB dice que no existe tasa aprobada) | Declarar como hipótesis |
| requires_sterilization | true | esterilización obligatoria 121 °C | KB | — | **confirmado** | — |
| temp_fruit | 12–18 °C | 12–18 (8–14 si cepa fría) | Tier B/A, confianza M | — | **confirmado** | — |

### Melena de león (`lions_mane`) — KB: `hericium_erinaceus.md`

| Parámetro | App | KB | Fuente KB (tier) | Literatura | Veredicto | Corrección sugerida |
|---|---|---|---|---|---|---|
| C:N | 25–48, ideal 33 | "no puede usarse de forma aislada" (Atila 2019); sin rango | Atila 2019 | Chutimanukul 2023 (Sci. Rep. 13:13316, doi:10.1038/s41598-023-40601-y): C:N de partida 33.4–65.5, con BE 14.5–42.6 % (mayor BE al C:N más alto, 65.5, caucho); Lu 2024 no reporta C:N | **discrepa/sin fuente**: el único dato primario leído muestra mejor BE en C:N alto que en el "ideal 33" | Marcar legacy; no usar C:N como señal de EB para melena |
| N / pH | 1.0–2.0 / 5.0–6.5 | — | — | Chutimanukul: pH inicial 6.7–6.9 (ajustado con cal a 6 ± 1) | sin fuente (pH consistente con rango 5–6.5 solo parcialmente) | — |
| humedad | 65 % | — | — | Lu 2024: control 62 % | **discrepa leve** (65 vs 62 medido en control) | — |
| eb_baseline / eb_optimal | 50 / **160**; la nota dice "Master Mix = óptimo, EB 150–180 %, Evitar eucalipto" | "No se mantienen rangos universales de BE"; "El [80,120] de la app es hipótesis"; 110–260 g/bolsa (masa no verificada) | KB: Tier B, confianza baja | Lu 2024 (https://www.frontiersin.org/articles/10.3389/fpls.2024.1436385/full): BE 92.5 % (astillas + 20 % salvado) y 89.1 % (fórmula con paja); Chutimanukul 2023: 14–43 % (tropical, caucho/bambú) | **discrepa fuertemente**: ningún estudio leído llega a 100 %; 150–180 % (Stamets/Master Mix) no tiene cita verificable en la KB. Rango app 50–160 tiene el span más amplio del catálogo | Bajar `eb_optimal` a lo medido (≈90 % Lu 2024) o marcarlo "sin fuente" hasta lote propio; quitar "óptimo" y "150–180 %" de la nota |
| supplementation_max | 25 % | 20 % salvado | Lu 2024 usa 20 % | Lu 2024: 20 % salvado en ambas fórmulas | **discrepa leve** (25 vs 20 medido) | Alinear a 20 |
| spawn_rate | 5 % | — | — | Lu y Chutimanukul no lo reportan | sin fuente | — |
| requires_sterilization | true | proceso térmico obligatorio | KB | — | **confirmado** | — |
| temp_fruit | 15–20 °C | inducción 14–18; desarrollo 16–20; techo 22 | Tier A, confianza M | — | **confirmado** (leve diferencia: 14–18 vs 15–20) | — |

### Reishi (`reishi`) — KB: `ganoderma_lucidum.md`

| Parámetro | App | KB | Fuente KB (tier) | Literatura | Veredicto | Corrección sugerida |
|---|---|---|---|---|---|---|
| C:N | 35–65, ideal 50 | subproductos de café C/N 40–60 (Cenicafé) | Cenicafé (K) | Atila 2020 (snippet): el rendimiento correlacionó **negativamente con N** y positivamente con C:N en residuos lignocelulósicos (https://agris.fao.org/search/en/records/65de6a200f3e94b9e5cef254) **(snippet)** | **consistente en dirección**, sin fuente directa para 50 | — |
| N | 0.7–1.2 | — | — | snippet anterior | sin fuente | — |
| pH | **app SPP 4.5–6.0**; targets (kb) **4.2–5.3** | 4.2–5.3 | Cenicafé 2005 (KB, tier "kb"; confianza media) | snippet: ninguna fuente de la búsqueda reportó pH en aserrín | **discrepa**: SPP legacy (4.5–6.0) y el override (4.2–5.3) no coinciden; el override cita la KB, que cita Cenicafé | Alinear SPP legacy a la KB |
| humedad | 60 % SPP; targets kb 65–70, ideal 67 | 65–70 % | Cenicafé | — | **discrepa** SPP vs targets; targets alinea con KB | Alinear SPP a 67 |
| eb_baseline / eb_optimal | 30 / 60 | BE total 5–20 %, setpoint 12 %; "El techo de 40 % de la app no tiene respaldo"; Cenicafé 13–15 % | Tier A/B, confianza M | Snippet: ≈22 % con 5 % lodo de palma, ≈19.5 % control con salvado de arroz (Songklanakarin, https://core.ac.uk/download/200876519.pdf) **(snippet)** | **discrepa fuertemente**: app 30–60 vs literatura y KB 5–22 %. Es la mayor brecha relativa del catálogo | Bajar a baseline ≈12, techo ≈20 (rango de la KB); implica reescribir `eb_*` de reishi |
| supplementation_max | 15 % | — | — | snippet: 5 % lodo de palma; 5 % salvado de arroz | sin fuente | — |
| spawn_rate | 5 % | — | — | — | sin fuente | — |
| requires_sterilization | true | "Serrín suplementado: BE variable; requiere esterilización" | KB | — | **confirmado** | — |
| temp_fruit | 20–26 °C | desarrollo 27–30 °C; incubación 25–30 | Cenicafé (confianza media) | snippet camboyano: 18–25 °C **(snippet)** | **discrepa** (app 20–26 vs KB 27–30) | Alinear a la KB o documentar el conflicto |

### Enoki (`enoki`) — sin ficha KB

| Parámetro | App | KB | Fuente KB (tier) | Literatura | Veredicto | Corrección sugerida |
|---|---|---|---|---|---|---|
| C:N | 25–40, ideal 27 (targets: lit., tier "high", Han 2024) | sin ficha | species-targets cita Han 2024 | Han 2024 (https://pmc.ncbi.nlm.nih.gov/articles/PMC11122278/): probó 22, 27, 37:1; 27:1 dio la mejor BE (108.03 ± 4.91 % vs 96.19 y 102.78) en sustrato **compostado**, botellas de 121 °C 2 h. Snippet: 30:1 mejor en otro estudio de aserrín/cáscara/salvado de arroz **(snippet)** | **confirmado el punto 27** (3 niveles, un estudio); el rango 25–40 y el tier "high" son una extrapolación de tres niveles de un solo trabajo; marcar tier "medium" | Bajar tier de "high" a "medium" |
| N, pH, humedad | 1.2–2.5 / 5.0–7.0 / 65 % | — | — | Han 2024: no reporta N, pH ni humedad. Snippet: 70 % de humedad en ensayo de ramio **(snippet)** | **sin fuente** | — |
| eb_baseline / eb_optimal | 60 / 90 (nota: "120 % requiere refrigeración activa <12 °C") | — | — | Han 2024: 96–108 % BE (industrial, botella). Snippets: 119.7 %, 123.5 % (30 % salvado), 265 % (cepa cultivada, 40 % paja) **(snippets)** | **sin fuente en KB**; el techo app (90) está **por debajo** de lo medido en Han (108) y la nota sobre 120 % no tiene cita | Revisar al alza o documentar que 90 es expectativa artesanal propia; quitar "óptima" de la nota |
| supplementation_max | 30 % | — | — | snippet: 30 % salvado maximizó BE (123.5 %) en cáscara de algodón **(snippet)** | **confirmado (snippet)**, sin cita KB | Citar |
| spawn_rate | 10 % | — | — | Han 2024: 30 mL de spawn líquido por botella (no comparable) | sin fuente | — |
| requires_sterilization | **ausente** | — | — | Han 2024 esteriliza a 121 °C | **discrepa** (cultivo en botella esterilizado) | Evaluar bandera (decisión de política) |

### Nameko (`nameko`) — sin ficha KB

| Parámetro | App | KB | Fuente KB (tier) | Literatura | Veredicto | Corrección sugerida |
|---|---|---|---|---|---|---|
| C:N | 30–50, ideal 40 | sin ficha | — | snippet (PMC9060681, *P. microspora*): control C:N 45.93, alternativa 40.55, con BE similar **(snippet)** | **parcialmente consistente (snippet)** | — |
| N, pH, humedad | 0.8–1.5 / 5.0–6.5 / 65 % | — | — | snippet J-STAGE: ≈70 % agua en spawn run de P. adiposa **(snippet)** | sin fuente | — |
| eb_baseline / eb_optimal | 40 / 100; nota: "EB hasta 100 % en roble + salvado (Stamets 2000)" | — | Tier 2 (libro), sin verificar | Snippets: 49.11 % (maní + salvado, Turquía), ≈71.6 % (maíz 20 % + salvado de arroz 5 %, tesis Taiwán), 90.75 % (aserrín:mazorca 38:38) **(snippets)** | **parcialmente confirmado (snippets)**: 49–91 % publicado; el 100 % no tiene cita verificable | Bajar a ≈50–90 o marcar sin fuente |
| supplementation_max | 20 % | — | — | snippet: 15 % salvado en control | sin fuente | — |
| spawn_rate | 5 % | — | — | — | sin fuente | — |
| requires_sterilization | true | `DECISIONS.md` L546 lo lista | KB | — | **confirmado (política)** | — |

## Discrepancias priorizadas por impacto en la predicción de EB

El impacto se estima por cuánto cambia `eb_baseline`/`eb_optimal` respecto al mejor respaldo disponible. Los `eb_*` alimentan `analyze()`/`eb-forecast-record.js` y los escenarios del perito, por lo que un techo sobrestimado infla toda la escala de esa especie.

1. **Reishi `eb` 30/60** frente a 5–22 % (KB y literatura). Brecha 2–3x. Es la corrección de mayor impacto relativo.
2. **Melena `eb_optimal` 160** y nota "150–180 %". Ningún estudio leído supera 93 %; la KB ya declara BE [80,120] como hipótesis. Brecha ≈1.7x frente a 92 %.
3. **Shiitake `eb_optimal` 100** frente a KB 30–60 % (Cenicafé 57.6 %). Sin datos propios.
4. **Djamor `eb` 70/110** frente a KB 35–75 % (setpoint 50 %). `eb_optimal` 110 lo respalda solo el boletín ICAR sin diseño experimental; el 130 no tiene fuente.
5. **Nameko `eb_optimal` 100** (Stamets, sin verificar) frente a 49–91 % en snippets.
6. **Orellana gris/blanca `eb_baseline` 90/80:** dentro de rangos publicados pero sin fuente como baseline; la literatura va de 5–9 % (paja sola) a 83–124 % (suplementada). Impacto alto porque son las especies de uso activo.
7. **Enoki `eb_optimal` 90** por debajo de lo medido (Han 2024: 96–108 %): error en dirección contraria, subestima.
8. **Eryngii:** SPP legacy (C:N 40–65, supp 25) contradice el override activo (25–40, 55); `requires_sterilization` ausente; el N citado a Li 2024 no figura en el artículo. `eb_optimal` 90 coincide con lo medido (74–87 %).
9. **Reishi `temp_fruit` y SPP legacy de pH/humedad** frente a Cenicafé (KB). Afectan puntuación de condiciones más que EB.
10. **Orellana gris: C:N mapeado a clases** (la atribución de Bellettini a "sin suplementar" vs "suplementada" no coincide con el texto leído) y N max 2.0 legacy por encima del umbral de inhibición 1.5 %.

## Confirmados con respaldo

- Enoki C:N ideal 27 (Han 2024, un estudio, tres niveles).
- Eryngii C:N 25–29 y humedad 65 % (Li 2024).
- Orellana: spawn 8 % (Bellettini, práctica 7–10 %), humedad 65 %, umbral de N 1.5 %.
- Shiitake, melena, reishi y nameko con `requires_sterilization: true` (KB y `DECISIONS.md`).
- Shiitake `temp_fruit` y melena `temp_fruit` (KB, confianza M).

## Pendientes y advertencias de esta auditoría

- Todo marcado "(snippet)" debe verificarse contra el texto completo antes de cambiar un valor de la KB (regla de `knowledge_base/AGENTS.md`: cambiar un rango de operación o setpoint de la app requiere autorización explícita; no se editó nada).
- No se buscó literatura para temp_fruit de orellanas, enoki y nameko, ni para spawn de reishi/melena/nameko más allá de lo anotado.
- No se pudo abrir `mdpi.com/2311-7524/11/10/1220` (HTTP 403).
- Referencias leídas en texto completo: Bellettini et al. 2019, *Saudi J. Biol. Sci.* (PMC6486501); Li et al. 2024, *Life* (PMC11123215); Han et al. 2024, *Life* (PMC11122278); Lu et al. 2024, *Front. Plant Sci.* 15:1436385; Chutimanukul et al. 2023, *Sci. Rep.* 13:13316 (https://pmc.ncbi.nlm.nih.gov/articles/PMC10432537).

---
title: "Auditoría de la Knowledge Base e investigación de vacíos ALT04, ALT07 y CQ01 — 2026-11-28"
document_id: DOC-0151
category: research
load_priority: on_request
last_reviewed: 2026-11-28
status: draft
authority: advisory_research
confidence: medium
related_documents:
  - unresolved_questions.md
  - literature_index.md
  - deep_research_synthesis_2026.md
  - microclima_operacion_remota_2026-11-04/informe.md
  - high_altitude_microclimate_shiitake_hericium_2026-08-05.md
  - calidad_poscosecha_economia_shiitake_2026-11-04.md
  - phenotype_dictionary_v0.1.md
  - ../06_operations/quality_control.md
  - ../01_species/lentinula_edodes.md
---

> Documento de investigación consultivo. No modifica SOP, setpoints, recetas, decisiones, tablas sincronizadas con Setas OS ni estado productivo. Ninguna cifra de este documento se promueve a parámetro operativo; las preguntas ALT04, ALT07 y CQ01 siguen abiertas.

# Auditoría de la Knowledge Base e investigación de vacíos — 2026-11-28

Responsable: Claude Code. Corte: `main` en `299d6d0`. Parte A: auditoría estructural y de redacción de `knowledge_base/` (excluido `archive_phase0/`). Parte B: investigación de tres preguntas abiertas que la literatura puede acotar sin datos de campo: ALT04 (CO₂ y calor de los bloques), ALT07 (O₂ a 2.600 m) y CQ01/CQ05–CQ07 (grados de calidad).

---

## Parte A — Auditoría

### A1. Comprobaciones automáticas

| Comprobación | Resultado |
|---|---|
| `scripts/generate_index.py --check` | Sincronizado. Una diferencia informativa: `workflow-template` tiene `title` como lista (plantilla; aceptable). |
| `scripts/quality/check_kb_sync.py` | 0 discrepancias reales; 10 de representación; 1 solo-KB; 19 solo-app (factores de extracción sin contraparte en la KB). |
| `scripts/quality/check_kb_sync_parsing.py` | OK. |
| `scripts/quality/check_repository.py` | Aprobado (2.030 archivos). |
| `scripts/quality/smoke_runtime.py` | Aprobado con el intérprete del proyecto (`.venv/bin/python`, `mcp` 1.30). **Corrección 2026-11-28:** la falla reportada en la primera pasada venía de ejecutar con el python del sistema (`mcp` 2.x); `mcp/requirements.txt` ya fija `mcp>=1.27,<2` y `scripts/quality/run.sh` elige el intérprete correcto. No es un defecto del repositorio. |

### A2. Hallazgos y correcciones

| # | Hallazgo | Documentos | Impacto | Acción |
|---|---|---|---|---|
| A2.1 | 45 rutas de `related_documents` escritas relativas a `knowledge_base/` o a la raíz del repo, no al documento. `generate_index.py` las resuelve por respaldo, pero un lector o enlazador estándar no. | 24 documentos (p. ej. `01_species/*`, `06_operations/batch_tracking.md`, `09_research/intake/precios_competitivos_shiitake_melena_2026-11-09.md`) | Verificación de referencias no reproducible fuera del generador. | **Aplicado (editorial):** convertidas a rutas relativas al documento. `INDEX.yaml` sigue sincronizado. |
| A2.2 | Referencias a archivos inexistentes: `../04_facility/ventilation.md`, `../05_equipment/esp32_firmware.md`. | `09_research/block1_energy_edge_ai_2026.md` | Enlace muerto. | **Aplicado:** eliminadas. |
| A2.3 | Referencia ambigua `batch_tracking.md` y `../intake/...` mal anidada. | `03_spawn/grain_spawn.md`, `09_research/weekly_brief_2026-08-14.md` | Enlace muerto. | **Aplicado:** apuntan a `../06_operations/batch_tracking.md` y `intake/shiitake_lot1_preproduction_validation.md`. |
| A2.4 | Cinco enlaces del cuerpo apuntaban a `08_brand/...` y `docs/brand/...` como si estuvieran dentro de `knowledge_base/08_brand/`. | `08_brand/design-system-documentation.md` | Enlaces muertos a la fuente canónica de marca. | **Aplicado:** `../../08_brand/...`, `../../docs/brand/...`. |
| A2.5 | Tabla de tasa respiratoria poscosecha (0/4/10/20 °C) sin fuente; documento con `confidence: very_high` (fuera del vocabulario; el generador lo normaliza a `high`). Un estudio de 2026 en shiitake a 4 °C mide 20–54 mg CO₂ kg⁻¹ h⁻¹ al día 8 (B1.3), por debajo de la banda de 45–65 de la tabla. | `09_research/deep_research_synthesis_2026.md` §5 | Cálculo de carga de frío con base no trazable. | **Aplicado:** nota de auditoría bajo la tabla, sin cambiar los valores. Recomendado: bajar `confidence` a `medium` (requiere decisión; el documento contiene afirmaciones de muchos tipos). |
| A2.6 | 75 documentos sin `status` en el frontmatter y 34 con valores fuera del vocabulario de `INDEX.yaml` (`draft/active/deprecated/superseded`), varios en texto libre (p. ej. «aprobado por ingeniero estructural…»). Persisten campos `confidence` faltantes en estándares de `00_project/`. | `01_species/*`, `02_substrates/*`, `03_spawn/*`, `07_business/*`, `09_research/intake/*` y otros | El frontmatter no distinguía vigente de borrador en los documentos canónicos más consultados. | **Aplicado:** `status` copiado del valor ya curado en `INDEX.yaml` (no cambia la clasificación); el texto libre original se conserva en `status_note`. Sin tocar: `canonical` (lo usa CANON) y `consultative_research` (también en INDEX; requiere ampliar el vocabulario). `confidence` de `00_project/` no se añadió: asignar confianza a un estándar es juicio del propietario. |
| A2.7 | 18 documentos `active`/`canonical` con `last_reviewed` de más de 90 días, todos estándares de `00_project/` (2026-07-07 a 2026-08-13) y research de agosto. | `00_project/IDENTIFIER_STANDARD.md`, `SYSTEM_FLOW.md`, `ARCHITECTURE_STATUS.md`, `CROSS_REFERENCE_STANDARD.md`, `ROADMAP.md`, `EDITORIAL_GUIDELINES.md`, `KNOWLEDGE_ARCHITECTURE.md` y 11 de `09_research/` | `ROADMAP.md` y `ARCHITECTURE_STATUS.md` con más de cuatro meses probablemente no reflejan DEC-019 a DEC-027. | No aplicado: revisar contenido requiere decisión del propietario (documentos arquitectónicos). Los research fechados pueden marcarse `superseded` cuando un informe posterior los cubra. **Revisado 2026-11-28 en DOC-0152:** el umbral de 90 días no es del proyecto (la revisión arquitectónica es cada 6–12 meses); los estándares sí requieren revisión por DEC-011, DEC-024, DEC-026 y DEC-027. |
| A2.8 | Redacción que las reglas de evidencia prohíben en documentos canónicos: «óptimo» con ⭐⭐⭐⭐⭐ (`thermal_insulation_guide.md`), «Zona óptima» (`pasteurization.md`), «óptimo para micelio» (`contamination.md`), «Granos Óptimos» y «species-optimal» (`grain_spawn.md`, `culture_storage.md`), «garantiza densidad uniforme» (`mixers.md`), «T° Óptima» (`comprehensive_guide.md`), columna «Óptimo (≥)» (`production_schedule.md`), leyenda ★★★★★ = Óptimo (`substrate_library.md`), «optimal starting point» (`laboratory_roadmap.md`). | Indicados | Afirmaciones de óptimo sin medición local. | **Aplicado (corrección verificable):** 15 reemplazos por «banda de referencia», «recomendado», «calificación máxima en la fuente» o similar; ningún valor cambia; `last_reviewed` actualizado. Excluidos usos legítimos: reglas de seguridad («siempre usar guantes»), citas de literatura con fuente y la etiqueta «óptimo» que la app muestra hoy, citada como tal. |
| A2.9 | Dos documentos sin frontmatter. | `04_facility/README.md`, `10_ai_workflows/templates/prompt_template.md` | Quedan fuera del índice. | Aceptable para README y plantilla; sin acción. |

---

## Parte B — Investigación

Método: búsquedas web; textos completos leídos por Europe PMC (XML de PMC) cuando existían; normas leídas en el texto publicado. Hosts bloqueados o con 403 en esta sesión: MDPI, apsnet.org, forest.go.kr, naqs.go.kr, law.go.kr, ttbz.org.cn, catalog.lib.kyushu-u.ac.jp. Lo que proviene solo de resúmenes de búsqueda se marca **unverified**.

### B1. ALT04 — ¿Cuánto CO₂ y calor generan los bloques por kg y fase?

**Posición vigente.** ALT04 abierta. DOC-0142 prohíbe asignar W/kg sin calorimetría o balance local y deducir calor del CO₂ con un coeficiente universal sin sustrato y cociente respiratorio conocidos. `high_altitude_microclimate_shiitake_hericium_2026-08-05.md:340`: «Falta medir generación de CO₂ y calor por kg de bloque y fase».

**B1.1 Serie temporal primaria (Tier 1, texto completo leído).** Jomura et al. (2020), *PLOS ONE* 15(5): e0232049, doi:10.1371/journal.pone.0232049 (PMC7233531). Aserrín de *Quercus serrata* + salvado de arroz 4:1 (base seca), 4 g secos por placa de 9 cm, humedad 65 %, autoclave 121 °C 60 min, cepa comercial Mori No. 290, 25 °C en oscuridad, n = 5. Respiración por analizador infrarrojo en cámara de 2,2 L:

| Día | mg CO₂ kg⁻¹ h⁻¹ |
|---|---|
| 7 | 73,2 (primera detección) |
| 15 | 520 |
| ~23 | descenso (valor solo en figura) |
| 29 | 549,8 (máximo) |
| 49 | 71,8 |

Biomasa fúngica: 1,7 mg/g de madera al día 29 y 4,9 mg/g al día 49. La respiración cae mientras la biomasa sigue creciendo: el máximo de CO₂ coincide con la colonización activa, no con la mayor biomasa. El artículo no dice explícitamente si «kg» es base seca o húmeda; el resto de magnitudes se expresan por masa seca, así que la lectura probable es **kg de sustrato seco** (no confirmado).

**B1.2 Datos a escala de bolsa (Tier 1, texto completo leído).** Lee et al. (2012), *Mycobiology* 40(3): 164–173 (PMC3483392). Bolsas de 1,4 kg de roble:salvado 8:2 al 63 % de humedad, cepa 921, 25–30 °C, 15 semanas. CO₂ dentro de la bolsa en la semana 15: 3,8 ± 1,3 % con tapón de algodón y 6,0 ± 1,6 % con tapa de 15 mm, sin diferencia significativa en crecimiento de hifas (2,3–2,8 mm/día). Pérdida de masa 0,84–0,86 g/día por bolsa; esa pérdida mezcla CO₂ y agua y no separa la respiración. Donoghue & Denison (1995), *Mycologia* 87: 239–244, doi:10.1080/00275514.1995.12026525, midieron O₂ y CO₂ en bolsa durante 77 días y reportan que dependen de cepa, etapa y tamaño del parche filtrante (**solo resumen**).

**B1.3 Poscosecha (Tier 1, texto completo leído).** Shiitake fresco a 4 ± 1 °C y 90 % HR: 20,99–54,28 mg CO₂ kg⁻¹ h⁻¹ al día 8 según tratamiento, control 40,31 (*Ultrasonics Sonochemistry* 2026, doi:10.1016/j.ultsonch.2026.107840; PMC13084692). Contraste con A2.5.

**B1.4 Conversión a calor (cálculo, no medición).** Con oxidación completa de carbohidrato (cociente respiratorio 1; ≈ 467 kJ por mol de CO₂ = 10,6 J/mg CO₂; el valor de 10,7 J/mg usado en `deep_research_synthesis_2026.md` §5.1 es coherente):

| mg CO₂ kg⁻¹ h⁻¹ | W/kg | CO₂ (g kg⁻¹ h⁻¹) |
|---|---|---|
| 73 | 0,22 | 0,07 |
| 520–550 | 1,5–1,6 | 0,52–0,55 |

Orden de magnitud para un bloque de ~1 kg de materia seca (≈ 2,5 kg húmedo al 60 %) en colonización activa: **≈ 1,5 W y ≈ 0,5 g CO₂/h por bloque** (≈ 0,4 L/h a 15 °C y 73,7 kPa).

**Límites de transferencia.**
- Placa de 4 g en capa fina, sin limitación de difusión y a 25 °C. Un bloque compacto de 1–3 kg tiene gradientes de O₂ y temperatura; la tasa por kg puede ser menor en el núcleo y la bolsa retiene CO₂ (B1.2).
- Una sola cepa, un solo sustrato y temperatura constante. Tenjo incuba a 21–25 °C con aire a 10–20 °C fuera de la caja; la tasa cambia con la temperatura.
- La conversión a calor supone RQ = 1; la degradación de lignina oxida sustratos con otro RQ. Por eso es una cota de orden de magnitud, no un parámetro.

**Uso propuesto (consultivo).** Como prior para dimensionar sensores, verificar la sensibilidad del balance de calor de DOC-0142 y diseñar el ensayo M4: medir la pendiente de CO₂ en caja cerrada con masa seca conocida en los días 7, 15, 30 y 50 tras inocular. No asignar W/kg al control.

### B2. ALT07 — ¿La menor presión parcial de O₂ a 2.600 m afecta el crecimiento?

**Posición vigente.** ALT07 abierta («Investigación; no asumir»). DOC-0142: no hay validación directa de shiitake a la presión de Tenjo.

**B2.1 Magnitud física (cálculo).** Atmósfera estándar a 2.600 m: P ≈ 73,7 kPa (≈ 553 mmHg), 0,728 veces el nivel del mar; pO₂ ≈ 15,5 kPa frente a 21,2 kPa. Coherente con el factor 1,37 de `unresolved_questions.md`.

**B2.2 Evidencia hipobárica en hongos.**
- Gamage & Ohga (2017), *Advances in Microbiology* 7: 575–587, doi:10.4236/aim.2017.77045 (resumen e introducción leídos; Tier 2, revista de baja selectividad, hongo de altura *Paecilomyces hepiali*). Reducción de −100 mmHg (≈ 87 kPa) dio el **mayor** crecimiento micelial en medio sólido y semisólido; −150 mmHg (≈ 81 kPa) el mayor en líquido y menor contenido de agua en medio sólido. No muestra inhibición en el intervalo de presión de Tenjo, pero el especialista de altura no representa a *L. edodes*.
- Phytopathology 67: 400 (1977) sobre germinación, crecimiento y esporulación de hongos bajo presión reducida a 23 °C: según el resumen de búsqueda, la inhibición crecía por debajo de 150 mmHg (pO₂ ≈ 4,2 kPa), el O₂ añadido la revertía en parte y a igual pO₂ la presión total baja inhibía más (**unverified**: apsnet.org 403). Si se confirma, Tenjo (≈ 553 mmHg) queda casi cuatro veces por encima de ese umbral.
- Lee et al. (2012) afirman que el micelio de *L. edodes* «no crece bien donde el oxígeno está limitado» y que su demanda de O₂ es mayor que la de otras setas, sin dar un umbral.

**B2.3 Lectura.** El efecto de la altitud sobre pO₂ (−27 %) es pequeño comparado con la limitación de O₂ que ya produce la bolsa: una bolsa con 3,8–6,0 % de CO₂ (B1.2) ha cambiado su atmósfera interna mucho más que lo que cambia el aire exterior entre el nivel del mar y Tenjo. La variable controlable que gobierna el O₂ del micelio es el intercambio por el filtro y la densidad del bloque, no la altitud. Inferencia (Tier 3): se conoce el mecanismo; falta la medición en Tenjo.

**Recomendación.** Mantener ALT07 abierta y bajar su prioridad. Reorientarla hacia una medición: la tasa de difusión del parche filtrante escala con la difusividad del gas, que a 0,73 atm es ≈ 1,37 veces mayor, y compensa parcialmente la menor pO₂. Medir CO₂/O₂ en la cabeza de bolsa (como Lee et al. 2012) en el lote 1 cierra la pregunta práctica mejor que la literatura.

### B3. CQ01, CQ05–CQ07 — ¿Qué normas de grado existen para shiitake?

**Posición vigente.** Verificación del 2026-11-17: ninguna norma para *Lentinula*; UNECE FFV-24 probablemente solo *Agaricus*; todo unverified por falta de acceso.

**B3.1 UNECE FFV-24 (primaria leída, TRADE/WP.7/2000/11/Add.4).** «This standard applies to the carpophores (fruiting bodies) of strains grown from the genus *Agaricus*». **Confirmado: no aplica a shiitake ni *Pleurotus*.** El Reg. (CE) 982/2002 y su sucesor 1863/2004 adoptan ese alcance.

**B3.2 China — NY/T 1061-2006 «香菇等级规格» (Grades and specifications of *Lentinula edodes*), Ministerio de Agricultura, vigente.** Texto publicado leído por OCR de baja calidad (bzxz.net). Partes legibles:
- Ámbito: shiitake seco (花菇, 厚菇, 薄菇) y **fresco**.
- Tres grados: 特级 (extra), 一级 (primera), 二级 (segunda).
- Requisitos básicos: sin especies ajenas, olor anormal, moho, pudrición ni materia extraña; fresco sin agua externa anormal; seco con 10–13 % de humedad.
- Criterios del fresco (tabla 4): color del píleo (pardo claro a pardo) y láminas (blanco cremoso); forma (semiesférica aplanada o umbrela); **grosor del píleo** (en extra se lee «>1,2 cm»); **estado del velo** (extra: velo blanco total o parcial entre estípite y borde; grados inferiores sin velo); **grado de apertura (开伞度)** en una escala de 0–10 «分», definida como diámetro interior del borde enrollado / diámetro del píleo, donde 10 = píleo plano; y tope de **ejemplares dañados, deformes y abiertos** por masa (se leen 1,0–2,0 % y 2,0–3,0 %; la asignación por grado es ilegible).
- Tolerancias por masa: extra 5 % (debe cumplir primera), primera **8 %** (debe cumplir segunda), segunda 10 % (debe cumplir los requisitos básicos). Un resumen de búsqueda daba 10 % para primera; el texto de la norma dice 8 %.
- Calibres por **diámetro del píleo** S/M/L (tabla 5), tolerancia 5 % (extra) y 10 % (primera y segunda). **Los valores numéricos de la tabla 5 no se recuperaron.** Una fuente secundaria (sohu.com, divulgativa) da para fresco: L > 6 cm, M 4–6 cm, S < 4 cm; seco: L > 5, M 3–5, S < 3 cm (**unverified**, no es la norma).
- Empaque: un solo grado y calibre por caja; rótulo con grado, calibre, número de norma, fecha de cosecha y de empaque.

**B3.3 Corea (unverified).** El Servicio Forestal de Corea gradúa el shiitake seco por forma, tamaño, apertura y color, en grados 특/상/등외, con tope de mezcla de 5 % (특) y 10 % (상); el fresco remite al estándar de productos forestales (aviso 2019-62). Hosts coreanos inaccesibles en esta sesión.

**B3.4 Implicaciones para CQ (consultivas).**
- **CQ01:** existe una norma oficial para *L. edodes* fresco. No calibra por masa unitaria, sino por diámetro (calibre S/M/L), separado del **grado** (extra/primera/segunda), que se define por apertura, grosor, velo y defectos. El modelo de Setas OS (primera/segunda/descarte por peso) mezcla los dos ejes. Para *H. erinaceus* y *Pleurotus* no se encontró equivalente.
- **CQ04:** NY/T 1061 da una definición operativa citable de «borde enrollado perdido»: el 开伞度 (diámetro interior del borde enrollado / diámetro del píleo, escala 0–10), medible con calibrador. Es candidato a anclar `cap_curvature_score` del diccionario de fenotipos.
- **CQ05:** la norma china no fija largo de pie en lo leído; sigue dependiendo del comprador.
- **CQ06/CQ07:** la tolerancia por grado (5/8/10 % por masa) es un modelo de «Grade A» distinto de «Grade A Yield ≥ 80 %» del CANON: la norma mide la conformidad de un lote empacado, no la fracción de la cosecha que alcanza el grado. Ningún hallazgo resuelve la contradicción CANON–`quality_control.md`; sigue siendo decisión humana.

**Siguiente paso.** Obtener el PDF oficial de NY/T 1061-2006 (8 páginas; std.samr.gov.cn o editorial China Agriculture Press) para leer tablas 4 y 5; con eso CQ01 tiene una referencia citable para calibre y CQ04 para apertura. Las cifras de B3.2 no deben usarse para clasificar hasta esa lectura.

---

## Resumen de estado de preguntas

| ID | Antes | Después de esta investigación | Cierra |
|---|---|---|---|
| ALT04 | Sin dato de literatura | Prior Tier 1 de laboratorio: 70–550 mg CO₂ kg⁻¹ h⁻¹ (25 °C, placa), pico en colonización activa; ≈ 1,5 W/kg seco por cálculo | No |
| ALT07 | Sin evidencia | Magnitud acotada (pO₂ −27 %); la atmósfera de la bolsa domina; evidencia hipobárica sin inhibición en el intervalo de Tenjo (Tier 2 + unverified) | No; baja de prioridad propuesta |
| CQ01 | Sin norma | NY/T 1061-2006 confirmada para shiitake fresco; tablas numéricas pendientes | No |
| CQ04 | Sin definición | Definición citable de apertura (开伞度) | No |
| CQ05–CQ07 | Abiertas | Sin cambio sustantivo | No |

## Fuentes

| ID | Referencia | Tier | Lectura |
|---|---|---|---|
| S1 | Jomura M., Kuwayama T., Soma Y., et al. (2020). Mycelial biomass estimation and metabolic quotient of *Lentinula edodes* using species-specific qPCR. *PLOS ONE* 15(5): e0232049. https://doi.org/10.1371/journal.pone.0232049 | 1 | Texto completo (Europe PMC PMC7233531) |
| S2 | Lee et al. (2012). Effects of aeration of sawdust cultivation bags on hyphal growth of *Lentinula edodes*. *Mycobiology* 40(3): 164–173. https://doi.org/10.5941/MYCO.2012.40.3.164 | 1 | Texto completo (PMC3483392) |
| S3 | Donoghue J.D., Denison W.C. (1995). Shiitake cultivation: gas phase during incubation influences productivity. *Mycologia* 87: 239–244. https://doi.org/10.1080/00275514.1995.12026525 | 1 | Metadatos y resumen de búsqueda |
| S4 | A novel physical hurdle technology by combining plasma-activated water and ultrasound for long-term stored shiitake mushrooms. *Ultrasonics Sonochemistry* (2026). https://doi.org/10.1016/j.ultsonch.2026.107840 | 1 | Texto completo (PMC13084692) |
| S5 | Gamage S., Ohga S. (2017). Effects of hypobaric and hyperbaric pressures on mycelial growth of isolated strain of wild *Ophiocordyceps sinensis*. *Advances in Microbiology* 7: 575–587. https://doi.org/10.4236/aim.2017.77045 | 2 | Resumen e introducción |
| S6 | Phytopathology 67: 400 (1977), resumen sobre presión hipobárica y hongos. https://www.apsnet.org/publications/phytopathology/backissues/Documents/1977Abstracts/Phyto67_400.htm | 1 | **Unverified** (403); solo resumen de búsqueda |
| S7 | UN/ECE (2000). Standard FFV-24 Cultivated Mushrooms (*Agaricus*). TRADE/WP.7/2000/11/Add.4. https://digitallibrary.un.org/record/430826 | Norma | Texto completo |
| S8 | Ministerio de Agricultura de China (2006). NY/T 1061-2006 香菇等级规格. https://m.bzxz.net/bzxz/136186.html ; ficha oficial https://std.samr.gov.cn/hb/search/stdHBDetailed?id=B7A5B403D02C5CE9E05397BE0A0A203B | Norma | Texto por OCR, tablas 4–5 parcialmente ilegibles |
| S9 | 掌握香菇分级窍门 (sohu.com). https://m.sohu.com/n/478318485/ | 3 | Resumen de búsqueda; unverified |
| S10 | Korea Forest Service, 표고버섯 (imsan_02_01.pdf). https://www.forest.go.kr/kfs/images/data/down/imsan/imsan_02_01.pdf | 2 | **Unverified** (host inaccesible) |

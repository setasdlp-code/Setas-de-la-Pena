---
title: "Verificación del informe de Gemini sobre química del sustrato de shiitake: C:N, N, carbonato y cal (2026-12-09)"
document_id: DOC-0165
category: research
load_priority: selective
last_reviewed: 2026-12-09
confidence: medium
status: active
primary_sources:
  - "Furlan et al. 2026, Agronomy 16(5):509, doi 10.3390/agronomy16050509 (texto; tablas por nivel no legibles)"
  - "Yu et al. 2022, Waste Biomass Valor. 13:929, doi 10.1007/s12649-021-01575-y (resumen; texto completo de pago)"
  - "Chen et al. 2022, Biomass Conv. Bioref. 12:1217, doi 10.1007/s13399-020-00794-y (resumen)"
  - "Baktemur et al. 2022, Not. Bot. Horti Agrobo. 50(1):12553, doi 10.15835/nbha50112553 (resumen)"
  - "Li et al. 2023, Front. Microbiol. 14:1290180, doi 10.3389/fmicb.2023.1290180 (resumen)"
  - "Moonmoon et al. 2011, Saudi J. Biol. Sci. 18(4):323, doi 10.1016/j.sjbs.2010.12.008"
related_documents:
  - ../01_species/lentinula_edodes.md
  - ../02_substrates/supplementation.md
  - ../02_substrates/shiitake_pellets_microlote_receta_v1.md
  - verificacion_parametros_shiitake_cn_eb_2026-12-06.md
  - unresolved_questions.md
---

# Verificación del informe de Gemini sobre química del sustrato (2026-12-09)

**Pregunta.** ¿Qué C:N y N de mezcla dieron la mejor y la peor BE en aserrín o pellet de madera dura más salvado de trigo, con qué método de carbono, y qué pH y colonización dan 1 % de Ca(OH)₂ frente a 1 % de CaCO₃? (prompt 1 del flujo con Gemini; SH10 y SH18).

**Insumo.** Informe de Gemini Deep Research entregado por el propietario el 2026-12-09. Tier: no verificado. Se contrastó cada cifra que cambiaría la KB; varias fuentes solo pudieron leerse en resumen porque el texto completo es de pago o las tablas no son legibles.

## Resultado de la verificación

| Afirmación del informe | Veredicto | Evidencia |
|---|---|---|
| Furlan 2026: 1 % de CaCO₃ dio la mayor BE; 2 % no mejoró y a veces la redujo; el yeso (2,5–5 %) bajó el pH y la BE | **Verificado** | Diseño 0/1/2 % CaCO₃ × 0/2,5/5 % yeso; eucalipto 80 + salvados 20; bolsa de 2 kg al 65 % de humedad; 121 °C 4 h; 4 oleadas; BE sobre masa seca medida a 105 °C. pH tras esterilizar entre 5,0 y 6,8: el CaCO₃ lo acercó a la neutralidad y el yeso lo bajó |
| Furlan 2026: pH 5,3 / 5,7 / 6,5 y BE 30,97 % / 39,95 % por nivel | No verificado | Las tablas por nivel no estaban en el texto accesible |
| Yu 2022: la mejor fórmula (28 % roble + 50 % tusa + 20 % salvado + 2 % yeso) dio 80,23 % de BE | **Verificado (resumen)** | El resumen da C/N medido de **67,21**; el informe dice 66,84. El control de roble (C:N 81,28; 57,15 %) y el pH 7,27 → 6,57 no se pudieron verificar: texto de pago |
| Chen 2022: en abedul con 0,5–0,8 % de N, una sola cosecha dio en promedio 651 g frescos por kg seco; urea y nitrato de amonio mataron el micelio | **Verificado (resumen)** | El N más alto alargó el ciclo y redujo la degradación de lignina. Un trabajo hermano (Bioresource Technology 2022) reporta que la mayor cosecha se logró con 1 % de suero lácteo y la colonización más rápida sin suplemento de N |
| Baktemur 2022: la mezcla A5 (roble + paja + salvado) tuvo el mayor rendimiento, 299,59 g/kg | **Verificado (resumen)** | El N del sustrato fue mínimo tras esterilizar (1,34 %) y máximo tras la cosecha (1,71 %). Los C:N por mezcla (33–39), las BE (92,9 / 45,04 %) y el carbono calculado desde la ceniza no se pudieron verificar |
| Li 2023: 1, 3 y 5 % de Ca(OH)₂ subieron polisacáridos y enzimas que degradan lignina durante la película marrón | **Verificado (resumen)** | El resumen no reporta pH ni BE. Es la fuente del «ensayo con 1–5 % de cal hidratada» que la KB atribuía a DOC-0126 sin cita completa |
| No hay estudio que compare 1 % Ca(OH)₂ frente a 1 % CaCO₃ con pH antes y después de esterilizar | Coincide con la KB | SH10 sigue abierta |
| Moonmoon tiene año 2011, no 2010 | **Verificado** | Saudi J. Biol. Sci. 18(4):323–328, número de octubre de 2011; aceptado y en línea en diciembre de 2010. Bolsas de 500 g; no indica número de oleadas |
| `supplementation.md`: la tabla de BE por nivel de suplementación (70–100 % y 80–120 %) no aplica a shiitake | **Correcto** | La tabla no cita fuente ni especie. En roble con ~20 % de salvado: Xu 2020 54,8 % (3 oleadas), Gao 2020 48,7 % (1 oleada), Ramírez-Carrillo 2002 24–261 % según cepa (3 oleadas) |
| `supplementation.md`: «incluir 1 % CaCO₃ + 1 % CaSO₄» contra el desbalance de pH no tiene fuente | **Correcto** | Furlan 2026 no probó 1 % de yeso, pero con 2,5–5 % el yeso bajó el pH y la BE |
| `supplementation.md` no documenta Ca(OH)₂ aunque la receta piloto lo usa (DEC-033) | **Correcto** | Se agrega con Li 2023 y la advertencia de SH10 |
| Hu 2022 (ácido acético liberado al esterilizar), Escobar 2007, Kumar 2022, Song 2025 | No verificado | No se incorporan |

## Consecuencias para la KB

1. **El C:N de mezcla con buena BE es más amplio que la ventana de la app.** Yu 2022 midió C/N 67,21 en su mejor fórmula (80,23 %), y Chen 2022 obtuvo ≈ 65 % en una sola cosecha con N 0,5–0,8 %. Sumado a Xu 2020 (mejor BE con C/N ≈ 46), los datos no sostienen un C:N ideal único. Además, los estudios miden el carbono de distinta forma (combustión, oxidación húmeda, calculado desde la ceniza), así que los C:N no son comparables entre sí sin aclarar el método. Se mantiene el rango 35–70 de confianza baja y se aclara que no es un óptimo.
2. **El CaCO₃ tiene evidencia directa de dosis:** 1 % rindió más que 0 % y 2 % en un ensayo de 4 oleadas con base seca. El yeso a 2,5–5 % rindió menos.
3. **La cal hidratada no tiene evidencia de pH ni de BE en shiitake.** El 1 % de Ca(OH)₂ del piloto sigue siendo una decisión de proceso (DEC-033) por validar con SH10.

## Fuentes

- Furlan et al. 2026: https://www.mdpi.com/2073-4395/16/5/509
- Yu et al. 2022 (resumen): https://link.springer.com/article/10.1007/s12649-021-01575-y
- Chen et al. 2022 (resumen): https://pub.epsilon.slu.se/27452/
- Chen et al. 2022, Bioresource Technology 344:126256 (resumen): https://pub.epsilon.slu.se/26259/
- Baktemur et al. 2022 (resumen): https://doaj.org/article/3d97e6209738423980bc2ef675d7fd5d
- Li et al. 2023: https://www.frontiersin.org/articles/10.3389/fmicb.2023.1290180/full
- Moonmoon et al. 2011: https://pmc.ncbi.nlm.nih.gov/articles/PMC3730944/

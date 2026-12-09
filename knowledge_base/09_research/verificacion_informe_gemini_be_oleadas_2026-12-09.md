---
title: "Verificación del informe de Gemini sobre BE por oleada en shiitake (2026-12-09)"
document_id: DOC-0164
category: research
load_priority: selective
last_reviewed: 2026-12-09
confidence: medium
status: active
primary_sources:
  - "El Sebaaly et al. 2024, PLoS One 19(11):e0309787, PMC11575786 (texto completo)"
  - "Sassine et al. 2024, Heliyon 10(12):e32562, PMC11237938 (tabla 1)"
  - "Ramírez-Carrillo & Leal-Lara 2002, Proc. 4th ICMBMP (texto completo)"
  - "Rocha et al. 2025, Horticulturae 11(8):915, doi 10.3390/horticulturae11080915 (texto, tabla 2)"
related_documents:
  - ../01_species/lentinula_edodes.md
  - ../06_operations/production_schedule.md
  - verificacion_parametros_shiitake_cn_eb_2026-12-06.md
  - unresolved_questions.md
---

# Verificación del informe de Gemini sobre BE por oleada (2026-12-09)

**Pregunta.** ¿Qué dice la literatura sobre el reparto de la BE entre oleadas de shiitake en bolsa de aserrín, cómo define cada estudio la BE y qué umbrales sirven para la primera cosecha? (prompt 2 del flujo de investigación con Gemini; preguntas SH08 y SH19).

**Insumo.** Informe de Gemini Deep Research entregado por el propietario el 2026-12-09, que leyó los archivos de la KB desde el repositorio público. Tier del informe: no verificado. Cada afirmación usada abajo se contrastó con la fuente primaria.

## Resultado de la verificación

| Afirmación del informe | Veredicto | Evidencia |
|---|---|---|
| El Sebaaly 2024: rendimiento por oleada T1–T6 (275/322, 428,6/221,4, 320,4/130,6, 389,9/351,5, 362,0/162,6, 461,1/113,9 g/bolsa) | Correcto, con una salvedad | Tabla 4 del artículo. En T5 la tabla imprime 164,2 g en la 2.ª oleada, pero el total de la tabla 3 (524,6) solo cuadra con 162,6. Las unidades también difieren: «g/kg» en la tabla 4 y «g/bolsa» en la tabla 3 |
| El Sebaaly 2024 calculó la BE sobre la masa húmeda de la bolsa, no sobre masa seca | **Probable, no demostrado** | La ec. 10 dice «peso seco inicial del sustrato». Pero las bolsas se llenaron con 1 kg de sustrato **ya humedecido** a 60–70 %, y cada BE es exactamente el total dividido por 1.000 g. Si el denominador fuera la masa seca real (≈ 300–400 g), la BE sería ≈ 150–250 %. El artículo no resuelve la contradicción |
| Sassine 2024 (mismo grupo) reporta N = 0,49 % para la misma muestra de roble, lo que explica el C:N 109,8 | Correcto | Tabla 1 de Sassine 2024: C 53,80 %, N 0,49 %, C/N 109,8, ceniza 7,45 %. DOC-0163 había señalado «53,80 / 0,48 = 112, no 109,8»: la diferencia es redondeo del N entre los dos artículos, no un error de cálculo. Lo demás de DOC-0163 §1 se mantiene (C calculado como MO/1,72; ceniza alta) |
| Ramírez-Carrillo & Leal-Lara 2002: BE acumulada por oleada de 7 cepas (tabla 1) | Correcto | Bolsas de 2 kg al ~54 % de humedad, 70 días a 24 °C sin abrir, sin choque frío ni inmersión; BE = g frescos / 100 g de sustrato seco. A 3 oleadas: 24,0 a 261,3 % según la cepa. La 1.ª oleada fue 19 % (L19) a 69 % (L21) del total de 3 |
| El rango «típico 45–65 %» viene de Delpech & Olivier 1991, Rinker 1991 y Levanon 1993; Royse 1997 reportó 75–125 % | Correcto | Ramírez-Carrillo & Leal-Lara, p. 2. La KB decía «buena ejecución 75–95 %»: el 95 es síntesis propia (`docs/research/investigacion_eb_shiitake_2026-12-05.md`), no la cifra de Royse |
| Rocha 2025: 4 oleadas, BE 41,55 % (2 kg, inmersión), 27,7 % (2 kg, inyección), 28,25 % y 32,52 % (3,5 kg) | Correcto | Tabla 2. Distingue Yield (sobre masa húmeda) y BE (sobre masa seca). La 1.ª oleada fue la mayor en bloques de 2 kg con ambos métodos de inducción |
| `production_schedule.md` dice «BE de referencia 40–70 %», distinto de la ficha (45–85) y de los indicadores (40/55/75) | Correcto, pero no es un error | El 40–70 % es la referencia general del proyecto que comparan los KPI de Setas OS v5 (alerta 40, óptimo 70) en `check_kb_sync.py`. Se conserva y se aclara su relación con las escalas por especie |
| «micelio óptimo 25 °C» en `lentinula_edodes.md` usa lenguaje que `AGENTS.md` no permite sin evidencia medida | Correcto | Se cambia a «máximo crecimiento a 25 °C», atribuido a la fuente |
| Umbrales de 1.ª cosecha propuestos por Gemini (< 20–25 %, 30–55 %, > 80 %; 8–11 % sobre peso húmedo en Rocha) | **No se adoptan** | Son inferencias del informe, no datos. El de Rocha deduce cifras por oleada a partir de una figura que el informe no extrajo |

## Consecuencias para la KB

1. **El rango de BE de la ficha (45–85 %) se apoya en parte en El Sebaaly (45–74 %), cuya base es dudosa.** No se cambia el rango: Ramírez-Carrillo (base seca explícita, 3 oleadas) y Zhou 2025 (base seca, 5 oleadas) lo sostienen. Se marca la cifra de El Sebaaly como de base incierta.
2. **La BE entre estudios solo es comparable si el denominador es el mismo.** En bolsas de 2 kg al 60 % de humedad, la masa seca es ≈ 0,8 kg. El registro del piloto debe guardar la masa seca inicial medida, no la nominal (SH08).
3. **El reparto de la 1.ª oleada varía más de lo que decía SH19**: 19–69 % del total de 3 oleadas según la cepa (Ramírez-Carrillo) y 46–80 % del total de 2 según el sustrato (El Sebaaly). Depende tanto de la cepa como del sustrato.
4. **Rocha 2025 es el dato más cercano al piloto** (bolsa de 2 kg, aserrín de madera dura suplementado, 4 oleadas, base seca explícita) y dio 41,55 % con inmersión: por debajo del piso típico de 45 %. Su sustrato fue eucalipto, no roble ni pellet.

## Fuentes

- El Sebaaly et al. 2024: https://pmc.ncbi.nlm.nih.gov/articles/PMC11575786/
- Sassine et al. 2024: https://pmc.ncbi.nlm.nih.gov/articles/PMC11237938/
- Ramírez-Carrillo & Leal-Lara 2002: https://www.gobe.si/dokumenti/Culture%20Conditions%20for%20Increasing%20Yields%20of%20Lentinula%20edodes.pdf
- Rocha et al. 2025: https://www.mdpi.com/2311-7524/11/8/915

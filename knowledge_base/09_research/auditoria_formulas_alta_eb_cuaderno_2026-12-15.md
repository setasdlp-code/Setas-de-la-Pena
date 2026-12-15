---
title: "Auditoría — Fórmulas de sustrato de alta EB (síntesis de cuaderno de 64 fuentes, 2026-12-15)"
document_id: DOC-0171
category: research
load_priority: selective
last_reviewed: 2026-12-15
confidence: low
status: draft
primary_sources:
  - "Síntesis asistida por IA de un cuaderno con 64 fuentes (PDF/URL); las URL originales no estaban disponibles. Lo conservado aquí es el registro de afirmaciones y su verificación."
  - "Gaitán-Hernández et al. 2020, Emirates J. Food Agric. — https://www.ejfa.me/index.php/journal/article/view/2076"
  - "Estudio UNNE (Bonplandia) cepas B05 y M3790 — https://revistas.unne.edu.ar/index.php/bon/article/download/5933/5623"
  - "Curvetto et al. 2002, HortTechnology 12(4):652–655 — https://journals.ashs.org/downloadpdf/view/journals/horttech/12/4/article-p652.pdf"
  - "Romero-Arenas et al. 2015, Rev. Mex. Cienc. Agríc. — https://www.redalyc.org/pdf/2631/263140688007.pdf"
  - "Rossi et al. 2003, Braz. J. Microbiol. 34(1):66–71 — https://www.scielo.br/j/bjm/a/nMHQPLQtRpLmh9xSBjqVg9n/?lang=en"
related_documents:
  - ../01_species/lentinula_edodes.md
  - ../02_substrates/substrate_library.md
  - ../02_substrates/supplementation.md
  - auditoria_eficiencia_biologica_shiitake_informe_2026-11-10.md
  - unresolved_questions.md
---

# Auditoría — Fórmulas de sustrato de alta EB

**Pregunta.** ¿Qué fórmulas de la síntesis del cuaderno (7 grupos, EB 98–188 %) son trazables a una fuente primaria y cuáles pueden mostrarse en Setas OS como referencia?

**Posición del proyecto.** Ninguna fórmula externa sustituye la receta local vigente (`02_substrates/shiitake_pellets_microlote_receta_v1.md`). Las EB de literatura no son predicciones para Tenjo: dependen de cepa, base de cálculo (seco/húmedo), número de oleadas y duración del ciclo.

## Hallazgos por fórmula

| # | Fórmula | Afirmación | Verificación (2026-12-15) | Tier | Destino |
|---|---|---|---|---|---|
| 1 | Paja de trigo PAC + yeso, ±soya/turba | EB 56–188 % | **No verificada.** El estudio de paja de trigo localizado (Gaitán-Hernández et al., PMC4166270) reporta 66,0–320,1 % según cepa e inóculo, no 56–188 %. Las cifras de soya (+30 %) y turba (−50 % *Trichoderma*) no tienen fuente identificada. Mezcla afirmaciones probablemente de *Pleurotus* y shiitake. | Sin verificar | Solo este registro |
| 2 | Rastrojo de sorgo 100 % | EB 145,11 %; fenoles 2,7197 mg GAE/g | **Verificada** (resumen): Gaitán-Hernández et al. 2020, cepa IE-256. Sin datos de humedad ni aditivos. | Tier 2 | Setas OS (referencia) |
| 3 | Chips de sauce + 24 % salvado de trigo | EB 118,86 % (M3790), 1–4 oleadas, 124 d | **Verificada** la EB, cepa y ciclo (resumen). La proporción 24 %, minerales, autoclave 90 min y 7 % de inóculo no se comprobaron en texto completo. | Tier 2 | Setas OS (referencia, con aviso) |
| 4 | Cascarilla de girasol ± salvado de trigo | EB 112 % / 108 %, 55 d, Somycel 4055 | **Parcial.** Curvetto et al. 2002 confirma que agregar salvado a SSH no cambió EB de forma significativa en shiitake. No se encontró «Somycel 4055» ni los valores 112/108 % en los extractos; Bavistin (carbendazim) es un fungicida: no transferible sin revisión regulatoria. | Tier 2 (dirección) / sin verificar (cifras) | Setas OS (referencia, con aviso) |
| 5a | Encino 70 / maíz grano 10 / rastrojo 10 / salvado 7 / arroz 3 | EB 103,02 % | **No verificada** (Martínez-Guerrero et al. sin localizar). | Sin verificar | Solo este registro |
| 5b | C-Agro2: encino 60 / rastrojo 10 / olote 28,5 / yeso 1,5 | EB 100,50 % a 265 d, CP-CA1 | **Verificada** la EB y el ciclo: Romero-Arenas et al. 2015. **Discrepancia:** la síntesis da «tasa de producción 1,30 %» para 5a; el artículo reporta 0,38/0,33/0,31 % para C-Agro1/2/3. | Tier 2 | Setas OS (referencia) |
| 6 | Bagazo + 25–30 % salvado de arroz + melaza 60 g/kg | EB 98,42 / 99,84 % a ~230 d | **Verificada** con matiz: Rossi et al. 2003. Los resúmenes no confirman que 99,84 % corresponda a la dosis de 60 g/kg de melaza; el +90,3 % de la melaza es un aumento relativo en la primera producción acumulada, no una EB. Con 15 % de salvado se obtuvo la mejor proporción comercializable. | Tier 2 | Setas OS (referencia) |
| 7 | Estándar Royse (aserrín 78–80 / salvado 18–20 / yeso 1 / CaCO₃ 0,5–1) | Referencia comercial; +10–15 % EB con soya y malta; L9 109 % | **No verificada** en esta tarea. La fórmula base coincide con la práctica descrita en la KB; el «+10–15 % EB» con soya/malta no tiene fuente identificada. | Sin verificar | Solo este registro |

## Conclusiones

1. La afirmación global «superando el 98 % e incluso el 100 %» compara EB de estudios con cepas, ciclos (55–265 d) y oleadas distintos. No es un ranking: no ordenar las fórmulas por EB.
2. Las cinco fórmulas con fuente localizada (2, 3, 4, 5b, 6) se registran en Setas OS (`research-recipes.js`) como **referencia de literatura no validada en Tenjo**. No entran al Formulador, al análisis ni a Producción.
3. Para 4 y 6 los porcentajes mostrados se normalizaron a base seca (la fórmula 4 se publicó en peso húmedo con 60 % de agua; la 6 expresa el salvado sobre el bagazo).
4. Ninguna de las cifras se leyó en texto completo; todas las verificaciones son de resumen o extractos.

## Pendientes (→ `unresolved_questions.md` al revisar)

- Obtener texto completo de UNNE (M3790) y Curvetto 2002 para confirmar proporciones y cepa.
- Localizar Martínez-Guerrero et al. (5a) y la fuente de las cifras de soya, turba, malta y L9.
- Ensayo local candidato de bajo costo: comparar 15 % vs 25 % de salvado (Rossi 2003) sobre la base de la receta v1, un solo factor variable.

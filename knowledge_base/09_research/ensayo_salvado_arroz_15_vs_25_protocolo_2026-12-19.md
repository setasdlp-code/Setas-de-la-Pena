---
title: "Protocolo de ensayo — Salvado de arroz 15% vs 25% sobre la receta v1 de shiitake"
document_id: DOC-0173
category: research
load_priority: selective
last_reviewed: 2027-01-02
confidence: low
status: draft
primary_sources:
  - "Rossi et al. (2003), Brazilian Journal of Microbiology 34(1):66–71 — https://www.scielo.br/j/bjm/a/nMHQPLQtRpLmh9xSBjqVg9n/?lang=en"
  - "Receta v1 (DOC-0127, DEC-033): pellets de madera dura 80% + salvado 20%, cal 1% s/ peso seco, 60% humedad, 10% spawn"
related_documents:
  - auditoria_formulas_alta_eb_cuaderno_2026-12-15.md
  - ../02_substrates/shiitake_pellets_microlote_receta_v1.md
  - ../06_operations/shiitake_microlote_pellets_sop_v1.md
  - unresolved_questions.md
---

# Protocolo de ensayo — Salvado de arroz 15% vs 25%

Propuesta de investigación posterior al lote 1. DEC-033 mantiene una sola formulación para ese lote. Diseño de un ensayo de dos brazos de un solo factor para **generar** evidencia local de EB, no para validar una cifra de literatura. La hoja de cálculo con cantidades recalculables está en [`ensayo_salvado_arroz_15_vs_25.xlsx`](./ensayo_salvado_arroz_15_vs_25.xlsx) (editar las celdas de «Parámetros»).

## Hipótesis y respaldo

Rossi et al. (2003) reportó, sobre **bagazo de caña + salvado de arroz** (otra base, otra cepa, ~230 días), mayor EB acumulada con 25 % de salvado (98,42 %) y mejor proporción comercializable con 15 %. Eso es **referencia, no predicción para Tenjo**: el ensayo mide la respuesta local, no confirma la de Rossi.

## Factor y brazos

Único factor variable entre brazos: **% de salvado de arroz** (base seca).

| | Tratamiento A | Tratamiento B |
| --- | --- | --- |
| Pellets de madera dura (base seca) | 85 % | 75 % |
| Salvado de arroz (base seca) | 15 % | 25 % |
| Cal hidratada Ca(OH)₂ | 1 % sobre peso seco de la base (fuera del 100 %) | igual |
| Humedad objetivo | 60 % base húmeda | igual |
| Spawn | 10 % del peso húmedo | igual |

**Salvedad:** la receta v1 canónica usa salvado de **trigo**; este ensayo lo sustituye por salvado de **arroz** en ambos brazos. La sustitución es constante, así que no confunde la comparación A vs B, pero A/B ya no son la receta v1 exacta.

## Cantidades (10 bloques de 2,0 kg por brazo, humedades supuestas pellets 8 % / salvado 12 %)

Por bloque de 2,0 kg (base seca de la mezcla = 0,8 kg):

| Insumo tal como llega | Tratamiento A | Tratamiento B |
| --- | --- | --- |
| Pellets de madera dura | 0,739 kg | 0,652 kg |
| Salvado de arroz | 0,136 kg | 0,227 kg |
| Cal hidratada | 0,008 kg | 0,008 kg |
| Agua a añadir | ~1,117 L | ~1,113 L |
| Spawn | 0,200 kg | 0,200 kg |

Recalcular en la hoja al medir la humedad real de cada lote. Método (de la receta v1): `base_seca = peso_húmedo × (1 − humedad_obj)`; cada insumo tal como llega = `seco / (1 − humedad_del_insumo)`; `agua = peso_húmedo − pellets − salvado − cal`.

## Variables constantes (obligatorio)

Misma cepa y mismos lotes de pellets y salvado; mismo peso por bloque, bolsa con filtro, tiempo y ciclo de autoclave (shiitake exige esterilización; >10 % de salvado la obliga), tasa de inóculo, e idéntico ambiente de incubación (~24–25 °C, oscuridad) y fructificación (15–18 °C, 85–95 % HR). Humedad idéntica entre brazos, ajustada por análisis previo.

## Réplicas y medición

- 5–10 bloques por tratamiento, diseño completamente aleatorizado (la hoja trae 10 por brazo).
- Medir por bloque: % de contaminación, días a colonización total y a pardeamiento, peso **fresco** por oleada, y diámetro del píleo en cm por ejemplar medido. Registrar deformación por separado: un ejemplar puede tener cualquier diámetro y ser deforme. Conservar el dato continuo para aplicar después los cortes acordados con el comprador (la lista anterior dejaba sin clase los diámetros de 3 a menos de 5 cm).
- Registrar carga de esterilización y posición de cada bloque. Si A y B quedan en cargas o estantes distintos, el efecto del manejo se confunde con el del salvado. Identificar todos los bloques asignados y sus pérdidas para calcular kg comercializables por bloque iniciado, además de EB. Los bloques de una misma preparación comparten fuentes de variación. Un solo ciclo orienta una repetición independiente.
- `EB (%) = fresco acumulado ÷ sustrato seco del bloque × 100`. No estimar: solo vale con peso fresco medido y sustrato seco real.

## Actualización 2027-01-02 — hay mejor evidencia para elegir los niveles que la que respalda este diseño

La investigación del 2026-12-31 localizó un ensayo **con curva completa de suplementación sobre aserrín**, que es una base más cercana a la nuestra que el bagazo de caña de Rossi: Moonmoon et al. (2011), *Saudi Journal of Biological Sciences*, con **siete niveles de 10 % a 40 %** y ambos salvados. Rendimiento por bolsa con salvado de **trigo**: 15 % → 83,5 g; 20 % → 137,3 g; 25 % → **153,3 g (máximo)**; 30 % → 147,8 g; 40 % → 125,0 g. Con salvado de **arroz** el máximo fue 105,3 g, consistentemente por debajo del de trigo.

**Salvedad de denominador, obligatoria al citar estas cifras:** el estudio declara base seca pero no publica un balance de masa verificable; por aritmética inversa su «paquete de 500 g» contenía ~200 g secos (153,3 g ÷ 0,766 de EB = 200 g). Leer «153 g por bolsa de 500 g» como EB del 30,7 % se equivoca por un factor de 2,5. Las cifras de arriba son **gramos por bolsa de ese estudio**, no EB, y no son directamente comparables con nuestros bloques de 2,0 kg.

Tres consecuencias para este protocolo, que **no lo invalidan** pero cambian cómo se lee:

1. **Los dos brazos no rodean la meseta, la cruzan por un lado.** Si la meseta está en 20–30 %, el brazo A (15 %) cae por debajo y el brazo B (25 %) cerca del máximo. El ensayo mediría sobre todo la diferencia entre «poco» y «suficiente», no la forma de la meseta, y la receta v1 (20 %) ya está dentro de ella. Un contraste más informativo para decidir la receta sería 20 % frente a 25 % o 30 %, con el 15 % sólo si interesa confirmar el borde inferior.
2. **La sustitución a salvado de arroz cambia dos cosas a la vez respecto de la v1.** El protocolo ya lo advierte y lo hace constante entre brazos, lo que es correcto para comparar A con B. Pero con la evidencia nueva de que el arroz rinde menos que el trigo sobre aserrín, un resultado pobre en ambos brazos admitiría dos lecturas —nivel de salvado o tipo de salvado— y no podría atribuirse. Si el objetivo es decidir la receta del proyecto, conviene un brazo de trigo como anclaje.
3. **Sigue sin existir la evidencia que justificaría un techo.** No se localizó **ningún estudio Tier 1 que mida contaminación frente a nivel de suplementación**: el umbral habitual de «20–25 %» circula en material comercial sin datos. Por tanto el 20 % de la receta v1 es una **decisión de riesgo declarada**, no un óptimo de rendimiento; el propio Moonmoon sitúa el máximo de rendimiento más arriba, en 25 %.

**Precedencia lógica, del mismo hallazgo:** a 2.600 m (~74 kPa) una autoclave a 15 psi manométricos no alcanza la temperatura de saturación de nivel del mar. Como la suplementación actúa sobre todo a través del riesgo de contaminación, y ese riesgo depende de si el ciclo térmico realmente esteriliza, **medir la temperatura en el núcleo del bloque precede a decidir el nivel de salvado**. Sin eso, un resultado malo a 25 % no distingue «demasiado salvado» de «esterilización insuficiente».

## Límites

Sin corpus de campo, cualquier EB esperada es referencia, no validación; este ensayo existe para generarla. El perfil de composición de los pellets es estimado (no medido). No usar fungicidas. No reformular para compensar un C:N estimado.

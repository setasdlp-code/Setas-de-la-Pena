---
title: Biblioteca de Sustratos
document_id: DOC-0013
category: substrates
load_priority: selective
last_reviewed: 2026-12-31
confidence: high
primary_sources:
  - Stamets 2000
  - Cotter 2014
  - Atila 2019 (paper_024)
  - Gupta & Sharma 2016
  - Cruz 2010
  - Rodríguez Valencia & Jaramillo López 2005 (Cenicafé — paper_006)
related_documents:
  - supplementation.md
  - sterilization.md
  - pasteurization.md
  - contamination.md
  - ../01_species/lentinula_edodes.md
  - ../01_species/hericium_erinaceus.md
  - ../01_species/pleurotus_djamor.md
  - ../09_research/active_research_knowledge.md
  - shiitake_pellets_microlote_receta_v1.md
status: active
---

# Executive Summary
Catálogo de evidencia sobre sustratos. DEC-013 establece shiitake como especie de arranque: la familia prioritaria es serrín de madera dura suplementado y esterilizado, y la formulación del lote 1 es DOC-0127, aprobada por DEC-033 el 2026-12-01 y sin validar en Tenjo. Las recetas de Pleurotus quedan como referencia futura. El lote 1 son 30 bloques de 2,0 kg; el microlote de cuatro bolsas queda como antecedente.

# Research Consensus

## Paja de Trigo — Pleurotus spp.
**Consensus**
Supported by:
- Stamets (Growing Gourmet and Medicinal Mushrooms)
- Cotter (Organic Mushroom Farming)
- Zied & Pardo-Giménez
- Gupta 2016

`P. djamor` puede crecer sobre paja pasteurizada, pero los resultados varían por cepa, sustrato y método. La auditoría 2026-07-23 retiró la BE universal de 80–130% y cualquier uso de esta receta como estándar activo.
**Strength of evidence:** Tier 2 (guías técnicas y revisiones); sin validación local.
**Project status:** referencia para una futura línea de Pleurotus.

## Master's Mix — Shiitake y Lion's Mane
**Consensus**
Supported by:
- Stamets 2000
- Cotter 2014
- Zied 2017

Las mezclas de serrín de madera dura suplementado son una familia relevante para shiitake y requieren un proceso térmico validado. La composición 50/50 es una referencia de literatura, no la receta aprobada del lote 1; no existe todavía una meta de BE del proyecto. Xu et al. 2025 (*Front. Nutr.*, texto completo, 1 kg de bolsa): sustituir el aserrín de encino por 10–30 % de KP, LBP o HRP (con 20 % de salvado) redujo el rendimiento frente al control (311 g/kg frente a 244 g/kg con 20 % KP); no hay evidencia de mejora con esos residuos. Desisa et al. 2023 (*J. Fungi*): gallinaza de pollo al 20 % sobre bagazo dio EB 86,83 %; base de EB mixta, no comparable sin normalizar.
**Strength of evidence:** Tier 2 para la familia aserrín de madera dura suplementado; Tier 3 para esta mezcla en partes iguales, cuyo rendimiento no tiene estudio revisado por pares localizado (ver «Corroboración 2026-10»). Sin validación local.
**Project status:** candidata sin aprobar. El lote 1 usa DOC-0127 (DEC-033).

## Subproductos de Café (Colombia) — L. edodes y G. lucidum
**Consensus (fuente única, investigación aplicada)**
Supported by:
- Rodríguez Valencia & Jaramillo López 2005 (Cenicafé/FNC — paper_006)

Los subproductos del café (borra, pulpa, aserrín de tallo) sirven como sustrato para hongos medicinales en mezclas formuladas a relación C/N objetivo (≈40 para shiitake; 40–60 para ganoderma). Ese ≈40 es el objetivo de diseño de Cenicafé para subproductos de café, no un óptimo medido; en aserrín + salvado el único conjunto con C/N y BE por fórmula (Xu 2020) obtuvo la mejor BE con C/N ≈46 y la peor con 37,7 (DOC-0163). La mejor formulación de shiitake medida (T2: 28% aserrín de café + 50% borra + 19% salvado de maíz) alcanzó rendimiento medio reportado de 57,6%. La definición de rendimiento debe conservarse y no asumirse automáticamente como BE comparable ni como umbral comercial del proyecto. La pulpa de café **sola no fructifica**; debe ir en mezcla y ≤15% en ganoderma.
**Strength of evidence:** ★★★☆☆ (una sola fuente, medida con réplicas, pero en clima de zona cafetera 18–23°C — más cálido que Tenjo)
**Conflicting evidence:** BE de café inferior a Master's Mix; revalidar bajo régimen térmico de Tenjo. Otros autores reportan BE mayores sobre cascarilla/borra (Leifa et al. 85–88%), lo que sugiere dependencia fuerte de cepa y proceso.

## Corroboración 2026-10: Master's Mix y BE por especie (propuesta, no implementada)

Fuente: `09_research/corroboracion_2026-10/djamor_ganoderma_kpi.md` (snippets, sin textos completos).

- **Master's Mix 80–120 % de BE es dato de cultivadores (Tier C), no de revisión por pares.** El investigador no encontró BE revisada para esta fórmula (50:50 aserrín duro:cascarilla de soya, atribuida a T. R. Davis). Aptitud según cultivadores: bien para ostra y melena de león; **mal ajustado para shiitake** (prefiere aserrín con 10–20 % de salvado). Propuesta (confianza baja): P. ostreatus/djamor 50–100 % (sp 70) y Hericium 50–100 % (sp 70). El [80,120] de la app no se modificó.
- Rendimiento fresco = BE × masa seca del bloque. Los 800 g que `yieldPerBlock` fijaba solo valían para ~3 kg húmedo (60–65 % humedad) a BE ~70 % (Pleurotus); no para Ganoderma ni shiitake. **Propuesta aplicada el 2026-12-31:** el app deriva ahora BE_objetivo × masa_seca_bloque = 0,55 × 800 g = **440 g** para el bloque de 2,0 kg al 60 % de humedad del lote 1. Sobre esa masa seca, los 800 g anteriores equivalían a EB = 100,0 % exacto. Sigue siendo un escalar único para todas las especies, y hereda de `beTarget` su condición de setpoint dentro de la banda 40–70 %, no de medición.

# Core Principles
- Pasteurización suficiente para Pleurotus en paja; esterilización necesaria para sustratos suplementados.
- La Field Capacity (FC) del sustrato al inocular es crítica: demasiado húmedo → bacteria; muy seco → micelio no crece.
- Compatible ≠ óptimo: usar el sustrato más accesible y económico que esté en el rango de BE aceptable.

# Technical Details

## Tabla de Sustratos por Especie

| Sustrato | P. djamor | P. ostreatus | L. edodes | H. erinaceus | G. lucidum |
|---|---|---|---|---|---|
| Paja de trigo | ★★★★★ | ★★★★★ | ★★ | ★ | ★ |
| Master's Mix (50/50) | ★★★★ | ★★★★ | ★★★★★ | ★★★★★ | ★★★★ |
| Serrín madera dura | ★★★ | ★★★ | ★★★★ | ★★★★★ | ★★★★★ |
| Bagazo de caña | ★★★★ | ★★★★ | ★★ | ★ | ★★ |
| Paja de arroz | ★★★★ | ★★★★ | ★★ | ★ | ★ |
| Troncos madera dura | ★ | ★★ | ★★★★ | ★★ | ★★★★★ |
| Cartón / papel | ★★ | ★★ | ★ | ★ | ★ |
| Borra de café (en mezcla) | ? | ? | ★★★ | ★★★ | ★★★ |
| Pulpa de café (en mezcla, ≤15%) | ? | ? | ★★ | ★★ | ★★ |
| Aserrín de tallo de café | ? | ? | ★★ | ? | ★★ |

★★★★★ = Calificación máxima en la fuente / ★★★ = Adecuado / ★ = No recomendado / ? = sin dato para esa especie

**Lectura de la tabla:** las estrellas orientan sobre aptitud y no califican evidencia; salvo las filas de café, esta KB no registra de qué fuente sale cada una. El ★★★★★ de Master's Mix en *L. edodes* contradice la «Corroboración 2026-10» (mal ajustado para shiitake según cultivadores): conflicto sin resolver, no usar esa celda para elegir receta.

**Nota (sustratos de café):** las calificaciones provienen de una sola fuente colombiana (paper_006, Cenicafé 2005) para *L. edodes* y *G. lucidum*, en clima más cálido que Tenjo. No hay datos para Pleurotus/Hericium sobre café en esa fuente. Borra sola BE shiitake ~16,9%; aserrín de tallo ~17,1% — usar siempre en mezcla formulada, no puros.

**Precaución sobre eucalipto:** la auditoría 2026-07-23 no encontró respaldo para una incompatibilidad universal con *P. djamor*. No aprobar una madera de eucalipto sin identificar especie, procedencia, tratamiento y respuesta de la cepa.

## Receta del lote 1 — pellets para shiitake (DOC-0127, DEC-033)

La guía externa Monte Jongas aporta 80% pellets de madera dura + 20% salvado en base seca, 1% Ca(OH)₂ sobre la base seca, 60% humedad base húmeda y 10% spawn de grano respecto del sustrato húmedo antes de inocular. Es la composición aprobada para los 30 bloques de 2,0 kg del lote 1. `shiitake_pellets_microlote_receta_v1.md` trae el método de cálculo y las cantidades históricas de cuatro bolsas; consultar ese archivo para la receta y `../06_operations/shiitake_microlote_pellets_sop_v1.md` para las compuertas. La fuente está en `manual_monte_jongas_shiitake_pellets_transcripcion_2026-10-27.md` y la auditoría en `../09_research/auditoria_manual_shiitake_pellets_monte_jongas_2026-10-27.md`.

**Pendientes:** pH objetivo 5,5–6,0 y Ca(OH)₂ al 1% deben verificarse; a ~2.600 m, 15 psi no equivale automáticamente a 121 °C y 90–120 min no constituyen ciclo aprobado. La composición es la misma en ambas escalas; el ciclo térmico no se traslada de las cuatro bolsas de 2,5 kg a los 30 bloques de 2,0 kg y se valida para la carga real (DOC-0122/0123).

**Abastecimiento y alternativas (2026-10-31):** la auditoría `../09_research/auditoria_pellets_maderas_shiitake_2026-10-31.md` (DOC-0130) revisa un reporte externo de pellets y maderas. Candidato con mayor puntaje en ese reporte: pélet de *Acacia mangium* de Mandra Renovable (Cogua), con compatibilidad con shiitake **no verificada**. También registra el conflicto abierto de Ca(OH)₂ frente a CaCO₃. El retamo espinoso **no tiene evidencia de cultivo de shiitake ni de melena de león** y no se usa como base del piloto (`../09_research/retamo_espinoso_shiitake_2026-10-31.md`, DOC-0129). Una tesis de pregrado de Bogotá (2016) cultivó *P. pulmonarius* con 30 % de retamo pulverizado sin inhibición (actualización 2026-11-06). Acacia y nogal (revisión 2026-11-07, `../../docs/research/acacia_nogal_shiitake_research_2026-11-07.md`): no hay ensayos publicados de shiitake en *A. mangium*, *A. decurrens*, *A. melanoxylon*, *Cordia alliodora* (nogal cafetero) ni *Juglans*; solo entran como tratamiento exploratorio con control de madera probada (AB10, AB11, AB20).

## Perfiles de Sustratos

### Paja de Trigo
- **Composición:** Lignocelulosa ~70% (celulosa 35%, hemicelulosa 23%, lignina 12%)
- **Disponibilidad Colombia:** Alta — subproducto agrícola abundante
- **Precio estimado:** 2,000–5,000 COP/kg
- **Tratamiento:** Pasteurización (75–82°C, 1–2h) suficiente para Pleurotus
- **Humedad objetivo:** 65–70% (FC)
- **BE del proyecto:** sin meta aprobada; referencia futura para Pleurotus
- **Riesgos:** Trichoderma si temperatura pasteurización insuficiente

### Master's Mix (50/50 Serrín + Cascarilla de Soya)
- **Composición canónica:** 50% serrín madera dura (roble) + 50% cascarilla de soya (*soybean hulls*).
- **Disponibilidad Colombia:** Media — serrín de roble disponible; cascarilla de soya peletizada disponible a través de proveedores agropecuarios y de alimentos balanceados.
- **Alternativa local:** 70–80% serrín + 20–30% salvado de trigo limpio + 1–2% yeso (más accesible localmente; formulación candidata para arranque).
- **Tratamiento:** **Esterilización obligatoria a 121 °C** (All American 1941X).
- **Humedad objetivo:** 60–65% (Field Capacity estricto).
- **BE referencia literatura (H. erinaceus, L. edodes):** 80–120% (referencia de literatura en condiciones controladas; requiere validación de masa seca y cepa en Tenjo). Dato de cultivadores, sin estudio revisado por pares localizado; en shiitake el ajuste reportado es malo (ver «Corroboración 2026-10»).
- **Riesgos:** Alta carga nutritiva soluble; cualquier fallo en ciclo de esterilización o manipulación aséptica produce contaminación bacteriana o *Trichoderma*.

### Serrín de Madera Dura (Sin Suplementar)
- **Composición:** Lignocelulosa >80% (alta lignina)
- **Disponibilidad Colombia:** Alta — aserraderos
- **Madera para shiitake:** identificar especie y procedencia; aprobarla mediante formulación y piloto, sin listas universales de compatibilidad
- **Tratamiento:** Pasteurización o esterilización según suplementación
- **BE esperada:** 50–80% (sin suplementar)

### Bagazo de Caña
- **Composición:** Celulosa ~45%, hemicelulosa ~25%, lignina ~20%
- **Disponibilidad Colombia:** Muy alta — subproducto cañero
- **Precio:** Muy económico o gratuito en zonas cañeras
- **Tratamiento:** Pasteurización suficiente para Pleurotus
- **BE del proyecto:** sin meta aprobada; referencia futura para Pleurotus
- **Riesgos:** Variabilidad por procedencia; puede traer contaminantes de proceso industrial

### Paja de Arroz
- **Composición:** Similar a trigo (mayor contenido silíceo)
- **Disponibilidad Colombia:** Alta en zonas arroceras
- **Tratamiento:** Pasteurización
- **BE esperada:** 70–100%
- **Riesgos:** Similar a trigo; humedad inicial más difícil de calibrar

### Subproductos de Café (borra, pulpa, aserrín de tallo) — Colombia
*Fuente: Rodríguez Valencia & Jaramillo López 2005 (Cenicafé/FNC — paper_006). Solo para L. edodes y G. lucidum.*

- **Materias primas y C/N:** pulpa 31 · borra 33 · aserrín de tallo de café 47 · salvado de trigo 21 · salvado de maíz 34.
- **Relación C/N objetivo de la mezcla:** ≈40 (shiitake) · 40–60 (ganoderma).
- **Humedad objetivo:** 62,5% · **Tamaño de partícula:** 0,5–2 cm · **Ca (CaCO₃/CaSO₄):** ≥0,6% (acondiciona pH y estimula crecimiento hifal).
- **Tratamiento:** Esterilización (121°C) recomendada; ruta artesanal a presión atmosférica documentada pero de mayor riesgo (ver `sterilization.md`).
- **Formulaciones validadas:**
  - **Shiitake T2** — 28% aserrín de café + 50% borra + 19% salvado de maíz (+Ca) → rendimiento medio **57,6%** (C/N 40). Cepas estudiadas: L54 y L4055; disponibilidad comercial actual no demostrada.
  - **Ganoderma T12** — con 11,5% borra → **13,1%**; **T13/T14** sin borra (más económicas para fincas lejanas de la fuente de borra), pulpa ≤15%.
- **Disponibilidad Colombia:** Borra (café tostado) accesible vía cafeterías/restaurantes; pulpa requiere cercanía a beneficio de café y uso fresco (<2 días) o ensilada. Tenjo/Cundinamarca **por confirmar** (ver Open Questions).
- **Riesgos:** BE inferior a Master's Mix; datos en clima 18–23°C (revalidar en Tenjo); **pulpa sola no fructifica**; borra densa limita BE por características físicas; contaminación temprana (~día 8) si esterilización deficiente.

## Field Capacity (FC) — Prueba Estándar

**Test:** Tomar puñado de sustrato ya humedecido y comprimir fuertemente.
- **FC correcta (~65%):** Solo escurren algunas gotas al exprimir fuerte.
- **Demasiado húmedo (>70%):** Escurre agua libremente — riesgo bacterias.
- **Demasiado seco (<60%):** No escurre nada — micelio crece lento o no crece.

## Proporción Spawn:Sustrato

Para el lote 1 de shiitake rige la dosis piloto de DEC-033, registrada en `../06_operations/lote1_shiitake_especificacion_ambiental.md` (provisional — piloto). No hay tasa canónica del proyecto. paper_006 (§3.4, p. 32) reporta 3,6% para spawn comercial, es decir 36 g por kg de sustrato estéril, y 5–7,5% para spawn propio; antes de aplicar esos valores se debe confirmar la base húmeda/seca y la definición experimental. Registrar siempre la tasa real y su denominador.

# Best Practices
- Medir y registrar la humedad del sustrato antes de inocular.
- Usar una sola formulación versionada por lote; en el lote 1 es DOC-0127 (DEC-033).
- Documentar proveedor, lote y BE por lote para comparar.
- No mezclar maderas de coníferas (pino, ciprés) con serrín — inhibición micelio.

# Common Failure Modes
| Fallo | Causa | Solución |
|---|---|---|
| Contaminación masiva en Master's Mix | Pasteurización en vez de esterilización | Esterilizar a 121°C |
| Micelio no crece | Sustrato muy húmedo (bacteria) o muy seco | Calibrar FC antes de inocular |
| BE baja en paja | Pasteurización insuficiente (Trichoderma) | Verificar temperatura y duración |
| Sustrato se seca rápido en carpa | Humedad FC inicial insuficiente | Agregar agua antes de inocular |

# Open Questions
- ¿Disponibilidad y precio de cascarilla de avena (oat husks) en Cundinamarca?
- ¿Sustrato alternativo regional a Master's Mix para H. erinaceus?
- ¿BE real de bagazo de caña local con P. djamor? (dato de campo pendiente)
- ¿Acceso real a borra/pulpa/aserrín de café en Tenjo/Cundinamarca, y a qué costo/volumen? (define si las formulaciones de café son operacionales o solo referencia)
- ¿BE de las formulaciones de café (T2 shiitake, T12 ganoderma) bajo el régimen térmico frío de Tenjo? (revalidación de campo pendiente)
- ¿Cepas L54/L4055 de shiitake disponibles comercialmente en Colombia? (las de Cenicafé eran donaciones de investigación)
- ¿Tuza de maíz molida como componente de sustrato para *L. edodes*? Nombrada de forma genérica junto a aserrín y bagazo en cultivo aséptico (paper_021), sin proporción, C/N, tratamiento térmico ni BE — no hay ensayo local ni dato específico de shiitake; requiere formulación control y prueba propia antes de considerarse candidato, conforme al protocolo de preproducción de `09_research/intake/shiitake_lot1_preproduction_validation.md`.

# References
- Gupta, R. & Sharma, K. (2016). Mycelial Growth and Fruiting Body Production on Different Substrates. ResearchGate.
- Cruz, A. (2010). Eficiencia biológica de Pleurotus spp. en sustratos colombianos. *Acta Biol. Colomb.*
- Stamets, P. (2000). *Growing Gourmet and Medicinal Mushrooms*. Ten Speed Press. pp. 51–82.
- Cotter, T. (2014). *Organic Mushroom Farming and Mycoremediation*. Chelsea Green.
- Rodríguez Valencia, N. & Jaramillo López, C. (2005). *Cultivo de hongos medicinales en residuos agrícolas de la zona cafetera*. Cenicafé/FNC, Chinchiná, Caldas. [paper_006 / paper_006]
- Ho, Q. B. T. & Suzuki, A. (2019). Technology of Mushroom Cultivation. *Vietnam Journal of Science and Technology*, 57(3), 265–286. [paper_021]

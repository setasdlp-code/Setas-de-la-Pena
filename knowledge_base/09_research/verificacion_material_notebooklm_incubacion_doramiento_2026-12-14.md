---
title: "Verificación del material generado con NotebookLM sobre incubación y doramiento (browning) de Lentinula edodes (2026-12-14)"
document_id: DOC-0168
category: research
load_priority: selective
last_reviewed: 2026-12-14
confidence: low
status: active
primary_sources:
  - "Kim et al. 2024, Mycobiology 52(6):439–445, doi 10.1080/12298093.2024.2430052 (texto completo, leído por agente documental)"
  - "Jomura et al. 2020, PLoS ONE, doi 10.1371/journal.pone.0232049 (texto, leído por agente documental)"
  - "Cornell Small Farms, guía de siete etapas de cultivo (texto)"
  - "DOC-0160, DOC-0166, DOC-0167 (verificaciones internas)"
related_documents:
  - ../01_species/lentinula_edodes.md
  - ../04_facility/incubation.md
  - tendencias_cultivo_shiitake_2026-11-08.md
  - investigacion_preguntas_abiertas_2026-12-14.md
  - verificacion_informe_shiitake_lentinula_2026-12-12.md
  - unresolved_questions.md
---

# Verificación del material NotebookLM sobre incubación y doramiento (2026-12-14)

**Pregunta.** ¿Qué afirmaciones del material «Incubación y doramiento del Shiitake» generado con NotebookLM (lección con 12 figuras, sin fuentes citadas) se pueden incorporar a la KB, cuáles ya están, y cuáles contradicen fichas canónicas?

**Insumo.** Texto de lección entregado por el propietario el 2026-12-14. Tier de origen: **no verificado**. No tiene citas; las figuras son descripciones sin imagen. Se contrastó cada cifra con la KB y con las fuentes ya leídas en DOC-0166 y DOC-0167. Lo que no tiene fuente en esos textos queda **no verificado** y no entra a canon.

## Resultado

Ninguna cifra nueva del material es verificable hoy. Tres afirmaciones contradicen fichas o documentos existentes y una requiere precisión en la KB (ver «Consecuencias»).

| Afirmación del material | Veredicto | Evidencia |
|---|---|---|
| El browning crea un escudo «impenetrable» | **Exagerado** | No hay fuente que mida impermeabilidad. La KB describe el browning como maduración con melanina (`lentinula_edodes.md`, Chang & Miles 2004). |
| Temperatura de colonización 20–25 °C; óptimo 23–25 °C; parada <5 °C o >35 °C | **Parcial** | KB: incubación 21–25 °C corroborada; setpoint 23 °C. Los límites de parada no están en la KB ni en las fuentes leídas. «Óptimo» es término prohibido sin medición (`knowledge_base/AGENTS.md`). |
| Colonización en oscuridad total o luz mínima | **Contradice incubation.md** | `04_facility/incubation.md`: «Luz: baja; sin necesidad de oscuridad total». La ficha de especie usa oscuridad para la colonización (Chang & Miles, corroborado). Diferencia por registrar; no se adopta. |
| CO₂ de 5.000 a más de 10.000 ppm acelera la colonización | **No verificado; contradice la KB en fructificación** | La KB fija ≤1.200 ppm para fructificación (decisión de ingeniería, confianza B). Para colonización no hay cifra en la KB ni en las fuentes leídas. ALT04 sigue abierta. |
| HR del cuarto de incubación 50–70 %; sustrato 55–60 % | **No verificado** | La KB no tiene HR de incubación corroborada. DOC-0166 registra un 50–60 % de saturación en aserrín de encino (UNAM, no verificado). |
| Colonización 30–45 d (aserrín), 45–60 d (paja), 6–12 meses (troncos) | **Parcial** | KB: 50–60 d hasta señales de madurez (Chang & Miles); el informe de DOC-0166 da ~30 d de corrida. Paja: solo Gaitán-Hernández 2014 (paja de trigo con inóculo suplementado), sin el dato de días. Troncos: 3–5 años de ciclo en el informe; los 6–12 meses de incubación no están verificados. |
| Luz indirecta de 50–100 lux o fotoperiodo 12/12 para inducir browning | **No verificado** | No hay fuente de lux para browning. Kim 2024 usó LED azul (450–460 nm, ~4 μmol/m²/s) con oscuridad previa de 60 d (texto completo). |
| La luz azul es particularmente efectiva para la película pigmentada | **Parcial** | Kim 2024 describe la pigmentación de primordios solo cualitativamente; el rendimiento sí fue medido (SH16). |
| Ventilación progresiva para bajar el CO₂ durante el browning | **No verificado** | Sin cifras. |
| Melanina y «estroma o pseudoesclerocio» | **No verificado** | El término «estroma» no aparece en la KB ni en las fuentes leídas. La melanina es coherente con Chang & Miles, sin cita específica. |
| Browning de 30–90 d; ciclo total de 90–120 d en bloques sintéticos | **Parcial; inconsistente dentro del material** | KB: browning 50–60 d (señales, no calendario) y total 90–150 d (tier B). El mismo material dice «3 a 4 meses» en bloques sintéticos, que equivale a 90–120 d. |
| Lacasas y oxidación de polifenoles como barrera contra *Trichoderma* | **Parcial** | *Trichoderma* en bolsas de shiitake: 68 % de 59 aislamientos en China (DOC-0160, verificado). La lacasa como barrera contra *Trichoderma* no se encontró (DOC-0167). |
| El estroma retiene agua y es barrera antimicrobiana | **No verificado** | Sin fuente. |
| *Penicillium raciborskii* lisa las hifas de shiitake | **No verificado** | No se encontró el estudio (DOC-0167). |
| Bacterias *Bacillus brevis*, *Stenotrophomonas maltophilia*, *Klebsiella oxytoca*, *Enterobacter aerogenes* persistentes | **No verificado** | Misma lista del informe de DOC-0166, sin fuente. |
| Troncos: 6–18 meses al aire libre, 60–85 % de sombra, humedad de madera 35–55 % | **No verificado** | Sin fuente en la KB. |
| Paja pasteurizada con inóculo mejorado de turba o pulpa de café | **No verificado** | No hay ensayo de inóculo mejorado en la KB. |
| Autoclave de 121 °C durante 2 a 3 horas | **Parcial** | KB: 2 h a 121 °C, 15 lb/pulg² (informe de DOC-0166, genérico). El rango de 2 a 3 h no está verificado. |
| Choque térmico a 10–13 °C | **Parcial** | Cenicafé y Royse: 12 °C; KB: fructificación 12–18 °C (corroborado). |
| Inmersión a 10–15 °C durante 6 a 24 h, o 30 a 300 min según cosechas previas | **Parcial** | KB: 2–4 h a 12 °C (Cenicafé); 12–24 h (book_007); 7–15 °C según fuentes. El tramo 30–300 min según cosechas previas no está verificado. |
| Filtro microbiológico en bolsa de polipropileno | **Ya en la KB** | `04_facility/incubation.md` y `02_substrates/`. |

## Consecuencias

1. **Sin incorporación directa de cifras no verificadas.** El material no entra a ninguna ficha canónica como fuente. Lo que sí entra es lo que ya estaba verificado.
2. **Precisión en la ficha de especie (`01_species/lentinula_edodes.md`, bloque de luz):** la frase «acortó la fase previa a inducción de 120 a 100 d con rendimiento igual o mayor» compara dos grupos de duración distinta (azul a 100 d frente a blanco a 120 d) y no mide el acortamiento. Kim 2024 lo presenta como conclusión de los autores, y el rendimiento frente al blanco de 120 d no es significativo en L808. La redacción debe decir eso. Propuesta en la auditoría de Opus (pendiente).
3. **Contradicción de incubación:** `04_facility/incubation.md` dice que no hace falta oscuridad total, y el material dice lo contrario. Se mantiene la ficha; el material no se usa como fuente.
4. **Piloto:** el CO₂ de 5.000–10.000 ppm en colonización es una hipótesis del material. Si se quisiera probar, va como parámetro piloto con fuente, fecha de revisión y criterio de salida (`knowledge_base/AGENTS.md`).
5. **Lenguaje a no trasladar:** «óptimo», «impenetrable», «ideal» y «altamente productiva».

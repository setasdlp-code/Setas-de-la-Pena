---
title: "Tendencias y técnicas recientes en cultivo de shiitake en bloque — investigación verificada"
document_id: DOC-0144
category: research
load_priority: on_request
last_reviewed: 2026-11-08
status: draft
authority: advisory_research
confidence: medium
related_documents:
  - ../01_species/lentinula_edodes.md
  - ../02_substrates/shiitake_pellets_microlote_receta_v1.md
  - ../02_substrates/sterilization.md
  - genetica_sustratos_shiitake_2026-11-04/informe.md
  - shiitake_verificacion_web_2026-10-25.md
  - unresolved_questions.md
  - literature_index.md
---

> Incorporación autorizada por el propietario el 2026-11-08. Documento de investigación consultivo; no modifica SOP, setpoints, receta, decisiones, tablas sincronizadas con Setas OS ni estado productivo. Ninguna cifra de este documento se promueve a parámetro operativo.

# Tendencias y técnicas recientes en cultivo de shiitake en bloque

**Informe consultivo — 8 de noviembre de 2026, America/Bogota.** Responsable: Claude Code (flujo `deep-research`: 5 ángulos de búsqueda, 22 fuentes obtenidas, 90 afirmaciones extraídas, 25 verificadas por votación adversarial 3 jueces, 18 confirmadas, 7 refutadas). Algunas páginas devolvieron 403 y se verificaron solo por resumen o metadatos.

## 1. Pregunta

¿Qué desarrollos, tendencias y técnicas prácticas (2023–2026) sobre shiitake en aserrín suplementado / tronco sintético son aplicables a un productor pequeño en Tenjo (~2.600 m s.n.m., 10–20 °C)? Ángulos: sustratos y C:N, suplementación, esterilización frente a pasteurización, cepas, pardeamiento/popcorn, inducción, reducción de ciclo, BE, *Trichoderma*, automatización y mercado.

## 2. Posición vigente del proyecto

- Preproducción, 0 lotes activos; lote 1 con spawn de cepa no identificada (DEC-019).
- Formulación del microlote: pellets de madera + salvado (`../02_substrates/shiitake_pellets_microlote_receta_v1.md`); esterilización a 121 °C obligatoria para sustrato suplementado (`../02_substrates/sterilization.md`).
- La ficha de especie deja luz, HR, CO₂ e inducción sin setpoint universal, a definir con ficha de proveedor y piloto instrumentado (DOC-0007).
- DOC-0140 ya trata genética × matriz × sustrato, humedad/masa seca y madurez; **no trata la luz** como variable.

## 3. Hallazgos verificados

Tier 1 = artículo revisado por pares (estudio único salvo indicación). Voto = jueces que confirmaron / total.

| # | Hallazgo | Tier / voto | Confianza | Relevancia para Tenjo |
|---|---|---|---|---|
| H1 | **Madera dura + salvado sigue siendo la referencia.** Fórmula 78 % aserrín / 20 % salvado de trigo / 1,5 % yeso / 0,5 % cal: acacia negra (*Robinia*) 97,26 % BE (~0,85 kg/bolsa) y roble 92,42 %, sin diferencia significativa entre ambos; colonización ~105 d; contaminación ≤4 %. BE sobre peso fresco; una cepa (0912), cinco flushes. | T1, 3-0 | Media | Concuerda con la ruta pellets de madera dura + salvado. Cifra no comparable con otros denominadores (SH08). *Robinia pseudoacacia* no es *Acacia*: no respalda pellets de acacia (ver `docs/research/acacia_nogal_shiitake_research_2026-11-07.md`, que cita el mismo estudio). |
| H2 | **Residuos de maíz y bagazo pueden sustituir parte del aserrín.** T6 (40 % tusa, 10 % caña de maíz, 30 % aserrín, 18 % salvado, 1 % yeso, 0,5 % cal, 0,5 % azúcar; C/N 45,75): 63,59 % BE en 3 flushes frente a 54,77 % del control 80 % aserrín (C/N 42,29); no difiere de T4 (61,22 %). Bagazo 80 % + gallinaza 20 %: 434 g / 500 g de sustrato húmedo, 5 flushes; bagazo + hoja de caña: 120 g. Roble/rastrojo/tusa sin suplemento: 100,5 % BE pero en 265 d y con cepa cálida. | T1, 3-0 / 2-1 / 3-0 | Media | Tusa y bagazo existen en la sabana y el país; candidatos para un ensayo posterior al lote 1, no para el lote 1 (SH03 exige formulación única). |
| H3 | **No hay C:N óptimo único.** En bagazo, la C:N más baja (20,96, N 2,04 %) acompañó la mayor BE, la colonización más rápida (26 d) y 5 flushes; en aserrín/maíz los mejores tratamientos rondaron C/N ~45. La regla “C/N 45 ± 1 es óptima” fue refutada (0-3). | T1, 3-0 | Media | La C:N es guía dependiente del material base, no consigna. Coherente con el uso de C:N en Setas OS como indicador, no como objetivo. |
| H4 | **Carbón vegetal no mejora rendimiento.** Carbón fino de eucalipto (1–16 %, sustituyendo aserrín) no aumentó el primer flush; control y 1 % dieron las mayores cosechas; efecto dependiente de cepa. Solo se verificó el primer flush. | T1, 3-0 | Media | Descarta un aditivo; no invertir en él. |
| H5 | **Luz LED azul tras la incubación oscura: a igual duración (100 d) supera a la luz blanca; el acortamiento del ciclo es inferido del diseño, no medido.** Bloques 85 % roble / 15 % salvado, 3 kg; 60 d en oscuridad a 23 °C + 40 d de LED azul (450–460 nm, 4 μmol/m²/s) = 100 d. Igualó o superó a 60 d de luz blanca (120 d): cultivar Sanbackhyang 1090 frente a 727 g (significativo), L808 555 frente a 482 g (no significativo). A igual duración (100 d), azul superó a blanca en ambos (1090/611 g; 555/360 g). Fructificación a 18 °C, 80 % HR, 1000 ppm CO₂; n ≥ 8 bolsas. | T1, 3-0 | Media | **Novedad para la KB.** Condiciones de fructificación cercanas a las de Tenjo. Ensayo barato (tiras LED) y reversible; requiere cepa caracterizada para interpretarse. |
| H6 | **El pardeamiento responde a luz muy tenue.** LED rojo y azul a 1,5 μmol/m²/s indujeron más pardeamiento superficial que a 10,5 o 20,5; sobre 20,5 μmol/m²/s LED o 300 lux fluorescente no fue eficaz; azul a 1,5 dio la mejor cosecha. Ciclo 1 h luz/1 h oscuridad, 60 d, 20 °C, 60 % HR, 1200 ppm. | T1 (nota corta 3 pp., 2018), 3-0 / 2-1 | Baja | Un trabajo coreano de 2017 halló óptimo intermedio (200 lx azul): “más tenue es mejor” no es general. DOC-0140 (Alberti) ya advierte que el pardeamiento no es criterio universal. |
| H7 | **La cepa domina el resultado.** Cinco híbridos coreanos (seleccionados de 117) bajo condiciones iguales: BE 36,1 % a 6,5 % (>5×), con tipos de fructificación alta, media y baja temperatura. | T1 (2015), 2-1 | Baja | Refuerza SH01/SH02 y DEC-019: sin cepa identificada, cualquier comparación de sustrato o luz queda confundida. Cepas no disponibles en Colombia; BE absolutas no sirven de referencia. |
| H8 | ***Trichoderma* es diverso y las cepas comerciales resisten poco.** 150 muestras contaminadas (norte/centro de China, 2020–2022): 90 aislados de 14 especies (dominantes *T. atroviride*, *T. macrochlamydospora*, *T. subvermifimicola*). En cultivo dual en PDA contra 35 cepas de *L. edodes*, inhibición 43–58 %; SX8 la más resistente. | T1, 3-0 | Media | Resultado in vitro y regional; la prevención (esterilización validada, higiene) sigue siendo la única defensa. Apoya SH05. |
| H9 | **Atajos de tratamiento térmico sin validación de rendimiento.** Sustrato de abedul (~80 % aserrín + grano/salvado) colonizó tras pasteurización por aire caliente a 75–100 °C igual que tras autoclave 121 °C (respiración y biomasa microbiana sin diferencia); sin datos de rendimiento ni BE (estudio preliminar). Ensayo SARE FNC26-1510 (barril atmosférico ~93 °C frente a autoclave) en curso, con melena de león y orellana, no shiitake; fin previsto 2026-12-11. | T1 preliminar 3-0; T2 propuesta 3-0 | Baja | **No cambia** la obligación de 121 °C. Vigilar resultados SARE como evidencia indirecta. |
| H10 | **La única referencia colombiana de tronco sintético es baja.** EAFIT (Medellín, 2007): 55 combinaciones de cáscara de cacao, residuo de algodón, astilla de roble, salvado, CaCO₃ y CaSO₄ dieron 5,3–21,5 % BE. | T2 (2007), 3-0 | Media | Línea base inferior: mezclas locales de residuos pueden quedar muy por debajo de madera dura + salvado. Las afirmaciones del mismo registro sobre tiempos de colonización, C/N >110 y mejores tratamientos fueron refutadas. |

## 4. Afirmaciones refutadas (no usar)

| Afirmación | Voto | Fuente |
|---|---|---|
| Aserrín de frutal colonizó 19 % más rápido que roble (4,70 mm/d; 105 frente a 114 d) | 0-3 | Fermentation 2025, 11, 245 (inconsistencia pera/durazno en el propio artículo) |
| C/N bajo redujo el rendimiento; óptimo C/N 45 ± 1 | 0-3 | Xu et al. 2020 |
| La cepa 07-84 (8–21 °C) se ajusta al clima de altiplano 10–20 °C | 1-2 | Noh et al. 2015 |
| Inducción por secado 12 h a la sombra + choque frío 24 h a 5 °C | 0-3 | Romero-Arenas 2015 |
| Colonización 69–125 d y C/N >110 en sustratos EAFIT | 0-3 | Registro Minciencias/EAFIT |
| Mejores tratamientos EAFIT: 75 % astilla de roble + 20–25 % salvado o 25 % algodón | 1-2 | Registro Minciencias/EAFIT |
| Sistema IoT redujo 70 % la mano de obra y el tiempo de respuesta a <5 min | 0-3 | ISJET (Tailandia) |

## 5. Acuerdo, conflicto y novedad frente a la KB

**Acuerdo.** H1 respalda madera dura + salvado como formulación inicial. H7 respalda DEC-019, SH01 y SH02 (la cepa condiciona todo). H8–H9 respaldan la esterilización a 121 °C y SH05. H2 (Desisa 2023: fórmula escrita en base seca, cálculo efectivo en base húmeda) es otro ejemplo del problema de denominadores que SH08 y DOC-0140 §4.4 ya señalan.

**Conflicto.** Ninguno con documentos normativos. H6 matiza el criterio de pardeamiento, en la línea de la advertencia de DOC-0140 §8.5.

**Novedad.** La luz (calidad espectral e intensidad) como palanca de ciclo y pardeamiento no figuraba en la KB (H5, H6). La sustitución parcial por tusa/bagazo (H2) amplía las opciones de materias primas regionales de DOC-0140 §4.3.

## 6. Brechas: sin evidencia verificada

Ninguna afirmación sobrevivió la verificación para: protocolos de choque frío, remojo o choque físico; manejo de fase popcorn; cepas comerciales de amplio rango disponibles en Latinoamérica; automatización/IoT de bajo costo; tendencias de mercado y valor agregado. Son preguntas abiertas, no temas sin importancia. Para inducción sigue vigente lo documentado en DOC-0007 (Rocha 2025, Cenicafé) y SH07.

## 7. Límites de transferencia

- Casi todo es de estudio único con una o dos cepas, de China, Corea, Etiopía y México, a 20–28 °C, no a 10–20 °C.
- La BE se define de forma distinta (peso fresco sobre sustrato seco, sobre húmedo o por bloque de 3 kg): solo las comparaciones dentro de cada estudio son válidas.
- Varias fuentes (2007, 2015, 2018, 2020) son contexto, no novedades del periodo 2023–2026.

## 8. Recomendación de ruta (sin ejecutar)

1. **Lote 1 sin cambios.** Ninguno de estos hallazgos justifica modificar la receta, el proceso térmico ni la inducción previstos.
2. **Registrar luz en el batch log desde el lote 1** (tipo de fuente, horas/día y, si hay medidor, intensidad en la superficie del bloque): costo cero y hace interpretables ensayos futuros. → SH16.
3. **Tras el lote 1, con cepa caracterizada:** contraste exploratorio LED azul (~450–460 nm, ~4 μmol/m²/s) frente a la luz actual después de la incubación oscura, un solo factor. → SH16.
4. **Ensayo posterior de sustitución parcial** de aserrín/pellet por tusa de maíz, con C:N y masa seca registradas. → SH17.
5. **Vigilar** el informe final de SARE FNC26-1510 (diciembre 2026) como evidencia indirecta sobre esterilización atmosférica. → SH05.

## 9. Fuentes

| Ref. | Fuente | Hallazgos |
|---|---|---|
| R1 | Zhou et al. (2025). *Fermentation* 11(5), 245 — sustratos de aserrín de distintas maderas para *L. edodes*. [PDF](https://mdpi-res.com/d_attachment/fermentation/fermentation-11-00245/article_deploy/fermentation-11-00245.pdf) | H1 |
| R2 | Xu et al. (2020). *RSC Advances* — sustratos de residuos de maíz para shiitake. [HTML](https://pubs.rsc.org/en/content/articlehtml/2020/ra/c9ra10405d) | H2, H3 |
| R3 | Desisa et al. (2023). *Journal of Fungi* 9, 811 — bagazo y suplementos. [PDF](https://mdpi-res.com/d_attachment/jof/jof-09-00811/article_deploy/jof-09-00811.pdf) | H2, H3 |
| R4 | Romero-Arenas et al. (2015). *Revista Mexicana de Ciencias Agrícolas* — roble/rastrojo/tusa. [Artículo](https://cienciasagricolas.inifap.gob.mx/index.php/agricolas/en/article/view/569) | H2 |
| R5 | Zied et al. (2024). *Agronomy* 14(4), 811 — carbón fino de eucalipto. [Artículo](https://mdpi.com/2073-4395/14/4/811) | H4 |
| R6 | Kim et al. (2024). *Mycobiology* 52(6), 439–445 — LED azul tras incubación oscura (PMC11749003). [PDF](https://rcastoragev2.blob.core.windows.net/e2b57ea58ca1751bd8dd4a6773457371/TMYB_52_2430052.PMC11749003.pdf) | H5 |
| R7 | Koo et al. (2018). *Journal of Mushrooms* 16(4), 331–333 — intensidad de luz y pardeamiento. [Registro](https://www.earticle.net/Article/A348305) | H6 |
| R8 | Noh et al. (2015). *Journal of Mushroom* 13(4), 294–300 — híbridos para aserrín. [Registro](https://www.koreascience.or.kr/article/JAKO201503264232970.page?lang=ko) | H7 |
| R9 | Cao et al. (2023). *Frontiers in Microbiology* 14 — *Trichoderma* en shiitake. [Artículo](https://www.frontiersin.org/journals/microbiology/articles/10.3389/fmicb.2023.1288585/full) | H8 |
| R10 | Eilertsen et al. (2023). *Fermentation* 9(8), 736 — pasteurización por aire caliente. [Artículo](https://www.mdpi.com/2311-5637/9/8/736) | H9 |
| R11 | SARE FNC26-1510, MyCo Planet LLC (propuesta, 2026). [Proyecto](https://projects.sare.org/sare_project/fnc26-1510/) | H9 |
| R12 | Villegas Escobar et al. (2007). *Ingeniería y Ciencia* 3(6) — EAFIT. [Registro](https://kujane.minciencias.gov.co/Record/REPOEAFIT2_9427d3d8547fd6c18e1c9a6d129c5a3a/Details) | H10 |

R1–R12 son identificadores locales de este documento, no IDs del catálogo global de literatura.

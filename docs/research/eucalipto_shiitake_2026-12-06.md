# Aserrín de eucalipto para shiitake en bolsa — evidencia y modelo (2026-12-06)

Alcance: investigación, sin cambios a código ni KB. Limitación: la web se consultó con herramientas restringidas; solo El Sebaaly 2024 se verificó en el texto. El resto son resúmenes/títulos y están marcados.

## 1. Qué hace hoy la app

- `substrate-catalog.js` `aserrin_eucalipto`: C 58,03, N 0,27, C:N 214,9, dig 3, `cs:['p_ostreatus_gris','shiitake']`, etiqueta "Aceites: rinde menos que madera dura". La nota ya reconoce que El Sebaaly contradice parcialmente la etiqueta.
- Tope 20 %: solo advertencia, en `substrate-diagnosis.js:47` (texto: "aceites esenciales (cineol, terpineol) reducen colonización 20–35 %. Máximo 20 %") y `perito-advisor.js:69` (`euc_over`, warning). No entra en `analyze()`: `eucPct` solo se devuelve.
- `substrate-analysis.js`: el eucalipto no tiene penalización propia en EB. Pasa por (a) C:N ponderado, (b) `DENSOS` (solo cuenta `densaP`), (c) `incompat` (vacío en shiitake), (d) `dig` (no aplica a shiitake/reishi, F-19), (e) `aerF` (=1 en shiitake con solo aserrín, H-A).
- KB: `substrate_library.md:98` ya dice que no hay incompatibilidad universal y exige identificar especie/procedencia/tratamiento. `DECISIONS.md:132` ("eucalipto excluido, inhibidor comprobado") es sobre *P. djamor* en paja pasteurizada, y la auditoría 2026-07-23 no lo respaldó. `deep_research_synthesis_2026.md:114` asume aceites y taninos sin cita.

## 2. Estudios

| Estudio | Eucalipto | Especie | Tratamiento | EB | Oleadas | Base de EB |
|---|---|---|---|---|---|---|
| El Sebaaly et al. 2024, PLoS One, doi:10.1371/journal.pone.0309787 (PMC11575786) [verificado] | 80 % + 20 % salvado | E. globulus | aserrín escaldado 15 min, bolsa 1 kg vapor 120 °C 6 h; cepa 3782 | 65,0 % (roble 80/20: 59,7; arce: 45,1) | 2 | peso fresco / sustrato seco |
| Ídem | 40 % + 40 % roble + 20 % salvado | E. globulus | ídem | 74,1 % (único significativamente mejor que roble) | 2 | ídem |
| Ídem | 40 % + 40 % arce + 20 % salvado | E. globulus | ídem | 57,5 % | 2 | ídem |
| Ídem, colonización | 80/20 | E. globulus | ídem | micelio visible día 15,7 (igual que roble); bolsa completa 75,2 d vs 72,2 d roble; mezcla 50/50 con roble 72,7 d | | |
| Furlan et al. 2026, Agronomy 16(5):509, doi:10.3390/agronomy16050509 [solo ficha KB `literature_database.md`, paper_027] | base aserrín de eucalipto (Brasil), % no extraído | Eucalyptus (no confirmada) | CaCO3 0/1/2 %, yeso 0/2,5/5 %, dos cepas | yeso reduce BE; 1 % CaCO3 mejora una cepa; EB no extraída | n/d | n/d |
| Rocha et al. 2025, Horticulturae 11(8):915, doi:10.3390/horticulturae11080915 [ficha KB paper_022] | bloques de aserrín de eucalipto 2 y 3,5 kg | n/d | inmersión vs inyección | "rendimiento" 16,6 % (inmersión) y 13,0 % (inyección); base distinta de EB, no comparable | n/d | n/d |
| World J Microbiol Biotechnol 2025, doi:10.1007/s11274-025-04346-2 (PubMed 40216633) [solo resumen de buscador, sin acceso al texto] | residuo de cosecha de eucalipto 90 % + salvado de arroz 10 % | n/d | n/d | 67 % en un ciclo | 1 | n/d |
| Redalyc 303026580006 (Brasil; cepas LE-95/01 y LE-96/18) [PDF ilegible, no leído] | extractos de aserrín de 7 especies y 3 clones, incl. E. camaldulensis, en agar | varias | in vitro | n/a: crecimiento micelial dependiente de cepa; resultado no verificado | | |
| Eucalyptus saligna en troncos (Brasil, "Mineral supplementation... eucalyptus logs", ResearchGate 26391420) [solo resumen] | troncos, no aserrín | E. saligna | suplemento mineral | 42,3–59,5 % según cepa | | |
| Mezcla eucalipto+álamo (referencia antigua citada en resúmenes, 36 % EB, 360 g/kg, colonización 40 d) [fuente primaria no identificada] | mezcla | n/d | n/d | 36 % | | |
| Spawn en India (E. globulus mejor sustrato de inóculo, 44 d) [solo resumen] | 100 % | E. globulus | n/d | n/a | | |

No encontré datos accesibles de Chile, Uruguay, Australia ni Cenicafé sobre shiitake en eucalipto, ni estudios de E. urograndis. No hallé ningún estudio que mida aceites, taninos o fenoles del aserrín de eucalipto sobre *L. edodes* en bolsa, ni comparación lavado/compostaje/envejecimiento. La literatura general sobre composta de aserrín para shiitake (poplar, PMC8862593) indica que el aserrín compostado acorta el tiempo de película marrón, pero no es específica de eucalipto.

## 3. Conclusiones

1. El eucalipto (globulus) sirve para shiitake. Solo, con 20 % salvado y esterilización: EB 65 % en 2 oleadas, similar al roble (no significativo) y con ~3 d más de colonización completa. La mezcla 50/50 con roble dio 74,1 %.
2. El "20 % máximo" no tiene base en shiitake. El único dato directo usó 80 % y 40 %. Si hubiera inhibición por aceites, habría aparecido como colonización inicial lenta (fue igual que roble al día 15,7) y no apareció. Sí hay una señal menor: el cierre de la bolsa fue 3 d más lento solo (la mezcla con roble no se retrasó).
3. Las advertencias de aceites 20–35 % no tienen cita verificable en la KB ni en la literatura que encontré. Las razones para cautela son otras: el estudio es uno solo (cepa 3782, un lote, n modesto, Líbano), usó esterilización 6 h a 120 °C (que volatiliza parte de los terpenos), y en Tenjo el aserrín será fresco de aserradero con riesgo de corteza/hojas (más N, más aceites) y pasteurización en vez de autoclave. Confianza media-baja para extrapolar.
4. Para *P. ostreatus* en paja pasteurizada la prudencia con aceites es razonable pero tampoco está verificada; el tope de 20 % puede quedarse allí como advertencia.

## 4. Por qué el modelo subestima (o no)

Con el código actual, `analyze()` da 56,7 % para eucalipto 80/20 (no 47). El 47 probablemente vino del catálogo anterior (C 50, N 0,15, C:N 350), que baja N y empeora ambos factores. Con los valores medidos actuales:

- C:N de mezcla = 71,4; shiitake `cn_optimal` es 35–70, ideal 50, así que cF = 0 (justo por encima de max). N medio 0,78 %, nF = 0,75. EB = 45 + 40·(0·0,6 + 0,75·0,4) = 57.
- No actúan: `incompat` (vacío), `digF` (=1 para shiitake), `aerF` (=1, H-A), pH (5,24 dentro de 5,0–6,0), penalización por eucalipto (no existe).
- El error es del rango de C:N, no del eucalipto. Con el mismo rango el roble 80/20 (C:N 55) da 78,8 % contra 59,7 % medido: sobreestima +19 puntos y el eucalipto subestima −8. El modelo invierte el orden real (roble > eucalipto en el modelo; en el estudio es lo contrario o igual). La mezcla 40/40/20 da 69,8 vs 74,1 medido (−4).
- Lo que explica la subestimación del eucalipto: el C:N de la mezcla (71,4) cae justo fuera del tope 70, que es un parámetro de especie para toda madera. El estudio muestra que C:N de 70–110 en el aserrín base es viable con shiitake.

## 5. Cambios propuestos (no aplicados)

| # | Cambio | Confianza |
|---|---|---|
| 1 | Cambiar etiqueta/nota del catálogo: quitar "rinde menos que madera dura" y poner "EB 65 % con 20 % salvado (1 estudio, E. globulus, esterilizado)". | Alta |
| 2 | Bajar la advertencia de `eucPct > 20` para shiitake: no avisar (o aviso informativo a >80 %); mantener 20 % solo para especies de paja/pasteurizadas, con texto que diga "precaución sin evidencia directa" y no "reduce colonización 20–35 %". | Media (el texto actual no tiene cita) |
| 3 | Revisar `cn_optimal.max` de shiitake (70): ampliar a ~90–100 para que 71 no dé cF = 0, o hacer que cF decaiga suavemente por encima del máximo. Verificar con `perito-regression` y el benchmark `literature-eb-benchmark.json` (3 entradas El Sebaaly + Zhou 92 %, roble 78/20 con C:N ~55). | Media; riesgo de empeorar roble ya sobreestimado |
| 4 | Corregir la sobreestimación del roble en el benchmark antes de tocar eucalipto; el desvío mayor es el roble (+19), no el eucalipto (−8). | Media |
| 5 | No agregar penalización específica por eucalipto hasta tener ensayo local. Si se quiere cautela, aplicar solo CV más ancho cuando `eucPct` > 50 % con aserrín sin curar. | Media |
| 6 | Experimento local en Tenjo (microlote): E. globulus fresco vs envejecido 30–60 d a la intemperie vs lavado, 80/20 y 40/40/20 con otra madera, medir días a colonización y EB por 2 oleadas con la misma base de cálculo. | Alta como siguiente paso |
| 7 | Anotar en KB que `DECISIONS.md:132` aplica solo a P. djamor/paja y que `deep_research_synthesis` (aceites/taninos) no tiene cita. | Alta |
| 8 | Si se cambia 3, subir `EB_MODEL_VERSION`. | Alta |

Lo que NO se sabe: efecto real del eucalipto fresco de Tenjo (especie, corteza, edad), pasteurización en lugar de esterilización, lavado/compostaje, y comparación con otras cepas.

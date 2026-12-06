# Auditoría de parámetros de shiitake (Lentinula edodes) en Setas OS — 2026-12-06

> **Revisión posterior (2026-12-06, DOC-0163, `knowledge_base/09_research/verificacion_parametros_shiitake_cn_eb_2026-12-06.md`).** No se adopta el C:N ideal 40 de la propuesta 5: Xu 2020 (aserrín + salvado) obtuvo la mejor BE con C/N ≈46 y la peor con 37,7, y el ≈40 de la KB es un objetivo de formulación de Cenicafé con subproductos de café. El roble C 53,8 / N 0,48 de El Sebaaly es de confianza baja (C calculado como MO/1,72; 7,45 % de ceniza). El reparto r = 0,57 es un promedio de tratamientos: en roble la 2.ª oleada fue mayor que la 1.ª.

Alcance: incubación, fructificación y fórmula de sustrato en bolsa de aserrín suplementado, tal como los usa `field-os-simulador/setas-os/`. Solo lectura; no se editó código ni KB.

**Limitaciones.** (1) En esta sesión no se reabrieron los artículos: las cifras de El Sebaaly 2024, Zhou 2025, Holgado-Rojas 2019, Moonmoon 2010, Kim 2024, Rocha 2025 y Cenicafé salen de lo ya verificado en el repo (`docs/research/investigacion_eb_shiitake_2026-12-05.md`, `knowledge_base/01_species/lentinula_edodes.md`). (2) Las cifras de Stamets, Royse/Penn State, Przybylowicz & Donoghue y Chen (Mushroom Growers' Handbook 2) están citadas de memoria como rangos de manual, sin página; verificar antes de promoverlas a la KB. (3) La cepa del lote 1 no está identificada (DEC-019), así que todo rango de fructificación depende de una clase térmica desconocida. Clases según Chang & Miles 2004 cap. 13 (KB): fría <10 °C, media 10–20 °C, cálida >20 °C; otros autores las solapan.

## 1. Tabla de parámetros

Rutas relativas a `field-os-simulador/setas-os/`. Confianza: A/M/B.

| Parámetro | Valor en la app (archivo:línea) | Literatura (rango, cita) | Veredicto | Conf. |
|---|---|---|---|---|
| T aire incubación | 21–27 °C, óptimo 25 (`room-cycle-targets.js:39-40`); tOpt 25 / tMax 30 (`flush-forecast-engine.js:228-229`, `biological-clock.js:57`) | 21–25 °C en bloque; micelio óptimo 24–27 °C en agar (Chang & Miles 2004; Royse; Przybylowicz & Donoghue; KB DOC-0007). El Sebaaly 2024 incubó a 20–22 °C (PMC11575786) | Ajustar a 21–25 °C de aire. El techo 27 °C choca con el límite de núcleo ≤28 °C (`room-cycle-targets.js:41`): con calor metabólico el núcleo pasaría de 28 °C. tMax 30 °C solo sirve como límite letal del micelio, no como setpoint | M |
| T núcleo máxima | 28 °C (`room-cycle-targets.js:41`) | Calor metabólico del bloque; micelio se daña por encima de ~32 °C (Stamets, manuales). La cifra "+4–8 °C" de Shi 2026 no está verificada (KB DOC-0007) | Correcto como alarma operativa; hipótesis hasta medir en Tenjo | M-B |
| HR de incubación | No definida en la app | Bolsa cerrada con filtro; HR ambiente no crítica (Chang & Miles) | Sin evidencia ni necesidad; omitir | M |
| CO₂ de incubación | No definido | Lee 2012 *Mycobiology* 40(3):164 (colonización en bolsa, solo orientativo) | Sin evidencia; no definir | B |
| Luz de incubación | No definida | Oscuridad o penumbra (Monte Jongas, KB). Kim 2024: luz azul tenue tras 60 d de oscuridad acortó la fase previa a inducción de 120 a 100 d (KB DOC-0144, estudio único, cultivares coreanos) | Sin evidencia suficiente para fijar setpoint; registrar luz en el batch log | B |
| Duración de incubación (colonización) | 60 d (`flush-forecast-engine.js:140`, `biological-clock.js:57`); "Ciclo largo 90–120 d" (`substrate-catalog.js:30`); "60–90 d" (`species-editorial.js:190`) | Colonización 50–60 d hasta protuberancias y retiro de bolsa (Chang & Miles); 60–120 d según cepa (Cenicafé 2005); Kim 2024: 120 d a inducción en el control | Aceptable como mínimo; ajustar a 60–90 d con rango por cepa. Hay tres cifras distintas en la app | M |
| Browning / maduración | Sin duración. `biological-clock.js:489-522` omite la etapa por no tener `nominalMaturationDays` | 22–25 °C, 50–60 d (Chang & Miles); Stamets y Royse: 3–6 semanas de pardeamiento tras colonizar. Luz muy tenue (~1,5 µmol/m²/s) mejoró el pardeamiento en una nota corta de 2018 (confianza baja) | Sin evidencia verificada. Proponer 21–40 d como estimado etiquetado heurístico. Hoy el reloj sobreestima la rapidez del ciclo | M-B |
| Choque / inducción (frío, inmersión, días) | Solo `requiresWaterImmersion: true` y etiquetas "Inmersión previa" (`flush-forecast-engine.js:132-133,141`). Sin T, duración ni choque frío | Inmersión 12–24 h (Chang & Miles, Monte Jongas); 2–4 h a 12 °C (Cenicafé); 24 h en agua con hielo (El Sebaaly 2024); Rocha 2025, *Horticulturae* 11(8):915, doi 10.3390/horticulturae11080915 (inmersión vs inyección). Cepas cálidas no necesitan choque frío | Correcto no fijar un choque obligatorio. Añadir parámetros opcionales (2–24 h, agua limpia, 12–18 °C) y registrar masa antes y después. Hay una contradicción: el motor da inmersión previa a la oleada 2 pero no a la 1 | M-B |
| T fructificación | `temp_fruit '12–18°C'` (`substrate-catalog.js:30`); KB 12–18 °C, 8–14 °C si cepa fría; `room-cycle-targets.js:42` = `null`; `co-cultivation-matrix.js:76` [14,17,21,25] | Cepa media 12–18 °C (Ohio State F-0041, Cornell; KB DOC-0007, ambos solo snippet). Stamets 10–21 °C; El Sebaaly 2024 fructificó a 16 °C. Cepa cálida hasta ~25 °C. Cenicafé y Holgado-Rojas 2019 (Cusco, 2.929–3.405 m, EB 40,6–51,3 %, sin cosecha a 3.665 m) muestran fructificación en clima andino/cafetero | Correcto como rango de cepa media; es "ajustar" a una sola cifra solo cuando se conozca la cepa. Mostrar la clase de cepa en la UI. `room-cycle-targets` debe ser coherente con el catálogo | M (B con cepa desconocida) |
| HR fructificación | 80–95 % (`species-editorial.js:219`); 80–92 % (KB); [75,82,88,93] (`co-cultivation-matrix.js:77`); `null` (`room-cycle-targets.js:44-45`, solo `literature_humidity_percent [80,95]`) | 80–92 % (Ohio State), 80–95 % (estudio de 13 cepas); Stamets 80–90 %; El Sebaaly >90 % | Ajustar a 80–92 % con 88–90 % al inicio del pinning. `species-editorial` usa 95 %, que supera la KB | M |
| CO₂ fructificación | 400–1.400 ppm (`co-cultivation-matrix.js:78`); KB 800–2.000, techo operativo 1.500, setpoint ≤1.200; `null` en `room-cycle-targets.js:46` | No hay umbral publicado específico de L. edodes (KB, confianza baja). Manuales: renovar aire para evitar tallos largos y sombreros pequeños | Sin evidencia. Mantener ≤1.200 como decisión de ingeniería, no como cifra de literatura. Alinear los tres archivos | B |
| Luz fructificación | 400–1.800 lux (`co-cultivation-matrix.js:79`) | Se requiere luz para primordios y pardeamiento; sin umbral verificado (KB: sin fuente) | Sin evidencia | B |
| Días a primera cosecha | 92 d (`flush-forecast-engine.js:131`, `biological-clock.js:57`) | Total del ciclo 90–150 d (KB); Kim 2024: 100–120 d a inducción; Holgado-Rojas 135–155 d (ciclo completo) | Optimista. Con colonización 60 d + browning 21–40 d + inducción 5–10 d, lo esperable es 95–120 d; proponer 110 d como nominal y banda 95–150 | M-B |
| Intervalo entre oleadas / reposo | 30 d entre oleadas (92/122/152, `flush-forecast-engine.js:131-133`); reposo 21 d (`:134`) | Manuales: reposo 7–21 d y nueva inmersión; ciclos de 2–4 semanas por oleada (Stamets, Royse, Chen) | Correcto en orden de magnitud (21 d de reposo + 9 d de fructificación). Sin cita directa verificada | M-B |
| Número de oleadas | 3 comerciales (`flush-forecast-engine.js:135`); reparto 55/30/15 % | El Sebaaly 2: 2 oleadas; Xu 2020 (doi 10.1039/c9ra10405d): 3; Zhou 2025: 5; comercial típico 3–5. Reparto: `flush-model.js:18` r=0,57 da ≈53/30/17 %, coherente con El Sebaaly (oleada 1 ≈ 63 % de 2) | Correcto y coherente entre `flush-model.js` y el motor | M |
| Maduración poscosecha | vida útil 15 d a 4 °C, pérdida máxima 6 % (`post-harvest-engine.js:68-80`) | Shiitake fresco 10–20 d a 1–4 °C (manuales) | Plausible; sin cita en el repo | B |
| tBase térmica | 6,5 °C (`flush-forecast-engine.js:137`) frente a 10 °C (`biological-clock.js:99`) | Micelio crece desde ~5 °C; sin valor publicado para modelo de grados-día | Contradicción entre archivos. Unificar (ambos son heurísticos) | B |

## 2. Fórmula de sustrato

| Parámetro | Valor en la app (archivo:línea) | Literatura | Veredicto | Conf. |
|---|---|---|---|---|
| Receta canónica roble 79 % + salvado 20 % + CaCO₃ 1 % | DEC (`knowledge_base/DECISIONS.md:537`) como "bloque canónico". El preset activo no es esa: `shiitake_microlote_pellets_v1` = pellets Weber 79,21 + salvado 19,8 + Ca(OH)₂ 0,99 (`substrate-catalog.js:180`) | Aserrín de latifoliada 78–80 % + salvado 18–20 % + 1–2 % de Ca (Zhou 2025: roble 78 / salvado 20 / yeso 1,5 / cal 0,5, EB 92,4 %, doi 10.3390/fermentation11050245; El Sebaaly 2024: 80/20, EB 59,7 %; Xu 2020: 80/18/yeso+cal) | Correcta como receta de literatura. Ojo: son dos recetas distintas (roble y CaCO₃ frente a pellets y Ca(OH)₂); la KB (`shiitake_pellets_microlote_receta_v1.md`) aclara que cal hidratada ≠ CaCO₃. Esa distinción debe verse en la UI | M-A |
| Salvado / suplementación máxima | 20 % (`substrate-catalog.js:30`); `species-editorial.js:188` dice máximo 15–18 % | 10–25 % salvado (Moonmoon 2010: mejor EB 76,6 % con 25 %; Royse 2005/2007: hasta 20 %) | Correcto 20 %. Contradicción: el texto editorial (15–18 % y "yeso 2–3 % no negociable") no coincide con la receta de 20 % y 1 %. La afirmación de pH 8,5 sin yeso carece de fuente | M |
| Humedad objetivo | 60 % (`substrate-catalog.js:30`; KB 60 % base húmeda) | 55–65 % (Zhou 55–60; El Sebaaly 60–70, medida a mano; Chang & Miles 55–65) | Correcto | A-M |
| pH inicial | 5,0–6,0 (`substrate-catalog.js:30`); Monte Jongas 5,5–6,0 | Óptimo de micelio 4,5–6,0; mezclas típicas 5,0–6,5; baja a ~4 durante la colonización (Chang & Miles, Przybylowicz & Donoghue) | Correcto. No hay evidencia de que 1 % de Ca(OH)₂ o CaCO₃ dé ese pH con los insumos reales: medir | M |
| C:N 35–70, ideal 50 | `substrate-catalog.js:30`; el preset dice "C:N≈50" (`:177`) | Chang & Miles y Cenicafé usan C:N≈25–40 en el sustrato de mezcla; la KB dice ≈40 (`substrate_library.md:61`); no hay C:N óptimo único (KB DOC-0144). Con el roble medido, la receta canónica da C 51,5 %, N 0,94 %, C:N ≈55 | Ajustar el ideal a 40 y el rango a 25–60, o declarar "sin evidencia". Hoy la app y la KB discrepan (50 frente a 40). El C:N calculado (55) depende de un solo análisis de roble libanés | B-M |
| N 0,6–1,2 % | `substrate-catalog.js:30` | N total de mezcla con 20 % salvado ≈0,6–1,0 % (derivado); exceso de N aumenta contaminación (Royse, Stamets) | Plausible; la receta canónica da 0,94 % | M-B |
| Tasa de inóculo 5 % | `spawn_rate:5` (`substrate-catalog.js:30`); lote 1 aprobado: 10 % del peso húmedo (DEC-033, DOC-0127) | 2 % (El Sebaaly), 3,6 % comercial y 5–7,5 % propio (Cenicafé), 5–10 % habitual en grano | Contradicción interna: 5 % frente a 10 %. Para el lote 1 usar 10 % y aclarar la base (húmedo vs seco). Rango de literatura 2–10 % | M |
| Aserrín de roble: C 53,8, N 0,48, C:N 109,8 | `substrate-catalog.js:64` | El Sebaaly 2024 (Líbano, un solo lote). Valores de roble en la literatura: N 0,1–0,5 % | Marcado ya como provisional; medir el lote propio. No aplica a pellets Weber (estimados) | B-M |
| EB 45–85 % | `substrate-catalog.js:30`, `species-targets.js:56`; KPI 40/55/75 en `kpi-thresholds.js:22` | Ver `investigacion_eb_shiitake_2026-12-05.md`: típico 45–65, bueno 75–95, andino/pasteurizado 35–50 | Correcto el rango. Contradicción: `kpi-thresholds` tiene óptimo 75 y objetivo 55, mientras `species-targets` tiene óptimo 85. Unificar | M |

### ¿Es plausible EB ≈79 % a 3 oleadas con el roble C 53,8 / N 0,48?

Es plausible como techo, no como esperado. Extrapolando El Sebaaly 2024 (roble 80/20, 59,7 % en 2 oleadas) con r=0,57 (`flush-model.js:18`): la 3.ª oleada añade ~+0,325 frente a +1,57 acumulado, o sea ×1,21, y da ≈72 %. Zhou 2025 llega a 92 % pero con 5 oleadas, bolsa de 2,5 kg y cepa distinta. En Tenjo hay tres factores a la baja: cepa no identificada, autoclave a 2.600 m sin ciclo validado y altitud (Holgado-Rojas 40,6–51,3 %). Lo esperable en las primeras tandas es 40–65 %. El 79 % queda ~7 puntos por encima del extrapolado y ~15–35 por encima del escenario realista. El C y N del roble influyen poco en EB en esta literatura: los estudios con roble varían más por cepa y oleadas que por composición. Recomendación: rotular 79 % como "techo con buena cepa, ≥3 oleadas" y no como pronóstico del lote 1. Confianza: M-B.

## 3. Contradicciones entre archivos (prioridad alta a baja)

1. Fructificación: `substrate-catalog.js:30` 12–18 °C; `room-cycle-targets.js:42` `null`; `co-cultivation-matrix.js:76` hasta 25 °C. CO₂ y HR igual: catalog y KB definidos, `room-cycle-targets` `null`.
2. Incubación 21–27 °C (`room-cycle-targets.js:39`) frente a KB 21–25 °C, y núcleo ≤28 °C (incompatible con aire a 27 °C).
3. Primera cosecha a 92 d (motor y reloj) frente a "90–120 d" (catalog), "60–90 d de colonización" (editorial) y 90–150 d (KB). Sin etapa de browning en el reloj.
4. tBase 6,5 (`flush-forecast-engine.js:137`) frente a 10 (`biological-clock.js:99`).
5. C:N ideal 50 (catalog) frente a ≈40 (`substrate_library.md:61`).
6. Spawn 5 % (catalog) frente a 10 % (DEC-033, lote 1).
7. Salvado máximo 20 % (catalog, receta canónica) frente a 15–18 % y yeso 2–3 % (`species-editorial.js:188-189`).
8. HR: 80–95 (editorial), 80–92 (KB), 75–93 con comentario "<85 %" (`co-cultivation-matrix.js:77,252`) y regla que penaliza >92 %.
9. KPI de EB 40/55/75 (`kpi-thresholds.js:22`) frente a 45/85 (`species-targets.js:56`).
10. `knowledge_base/DECISIONS.md:537` habla de "79 % roble + 1 % CaCO₃", pero el preset activo usa pellets y Ca(OH)₂.

## 4. Cambios propuestos (prioridad)

1. Alinear fructificación: T 12–18 °C (cepa media) con clase de cepa visible; HR 80–92 %; CO₂ ≤1.200 ppm marcado "decisión de ingeniería"; completar o retirar los `null` de `room-cycle-targets.js`.
2. Incubación: aire 21–25 °C; tope de núcleo 28 °C; tMax 30 solo como límite de daño.
3. Reloj: añadir `nominalMaturationDays` 21–40 d (heurístico) y mover la primera cosecha nominal a ~110 d con banda 95–150 d. Unificar tBase.
4. Spawn: 10 % para el lote 1 (DEC-033) y aclarar la base; el catálogo mantiene 5 % solo como valor genérico.
5. C:N ideal 40 (rango 25–60) o marcarlo sin evidencia; unificar con `substrate_library.md`.
6. Unificar KPI de EB y rotular 79 % como techo; esperado del lote 1: 40–65 %.
7. Corregir `species-editorial.js` (salvado 15–18 %, yeso 2–3 %, pH 8,5) o citar fuente.
8. Inducción: añadir parámetros opcionales (inmersión 2–24 h, agua limpia, registrar masa) sin choque frío obligatorio.
9. Verificar las citas de manual (Stamets, Royse, Chen, Przybylowicz & Donoghue) con página antes de promover cualquier cifra.

## Verificación 2026-12-06

Verificación web de las cifras citadas de memoria en la auditoría. Solo se editó este informe. Las páginas son las impresas en el PDF.

**Fuentes abiertas (todas leídas en esta sesión):**

- **[HB2-Chen]** Chen, A.W., "Shiitake Bag Cultivation", *Mushroom Growers' Handbook 2* (MushWorld, 2005), pp. 73–87. PDF: <https://www.fungifun.org/docs/mushworld/Shiitake-Mushroom-Cultivation/mushroom-growers-handbook-2-mushworld-com-chapter04-01-01_p.73.pdf>. Incluye las tablas de Stamets 1993/2000 (Tabla 10, p. 83) y de Hsu 2003 (Tablas 6–7, p. 81).
- **[HB2-Royse]** Royse, D.J. y Shen, Q., "Shiitake Bag Cultivation in the U.S.", *Mushroom Growers' Handbook 2*, pp. 88–90. PDF: <https://www.fungifun.org/docs/mushworld/Shiitake-Mushroom-Cultivation/mushroom-growers-handbook-2-mushworld-com-chapter04-01-02_p.88.pdf>
- **[HB2-Thai]** Thevasingh et al., "Shiitake Bag Cultivation in Thailand", *Handbook 2*, pp. 110–120. PDF: <https://www.fungifun.org/docs/mushworld/Shiitake-Mushroom-Cultivation/mushroom-growers-handbook-2-mushworld-com-chapter04-03_p.110.pdf>
- **[HB2-Cap2]** *Handbook 2*, cap. 2, p. 27 (clases de cepa). PDF: <https://www.fungifun.org/docs/mushworld/Shiitake-Mushroom-Cultivation/mushroom-growers-handbook-2-mushworld-com-chapter02-01_p.27.pdf>
- **[PSU]** Penn State, Mushroom Research, "Production technology" (Royse): <https://plantpath.psu.edu/about/facilities/mushroom/resources/specialty-mushrooms/production-technology>
- **[FungiAlly]** SARE, *FungiAlly Shiitake booklet* (2019), sección "indoor shiitake on supplemented sawdust", pasos 9–13 (el PDF no trae paginación legible): <https://projects.sare.org/media/pdf/F/u/n/FungiAlly_Shiitake_booklet_32419.pdf>
- **[Kim2009]** Kim et al., *J. Mushroom Sci. Prod.* 7(3):115–121 (sin DOI): <https://koreascience.kr/article/JAKO200914364645005.pdf>
- **[ElSebaaly2024]** *PLoS ONE*, doi 10.1371/journal.pone.0309787 (<https://pmc.ncbi.nlm.nih.gov/articles/PMC11575786>).
- **[Lee2012]** Lee et al., *Mycobiology* 40(3):164–167, doi 10.5941/MYCO.2012.40.3.164.
- **[Royse&Bahler1986]** *Appl. Environ. Microbiol.* 52(6):1425–1427, doi 10.1128/aem.52.6.1425-1427.1986. Solo se leyó el resumen: dice que las corridas de micelio más largas dan más EB, sin fórmula ni temperaturas.

Nota técnica: al extraer el texto de los PDF de MushWorld se perdió el símbolo "°C" (aparece "25" por "25 °C"). El contexto y la página de Penn State ("12C") confirman que son °C.

**Hallazgo clave.** Chen, Stamets, Royse y Hsu describen dos sistemas distintos y la app los mezcla. Con *browning* dentro de la bolsa, la corrida de micelio dura 60–90 d y la primera cosecha llega tras el choque o la inmersión. Con *browning* fuera de la bolsa (Royse, bolsa abierta tras 20–25 d y 28 d de curado) el ciclo es de unos 2–3 meses. Cualquier "días a primera cosecha" depende de ese sistema y de la cepa.

### Tabla de verificación

Veredictos: CONF = confirmada, CORR = corregida, NV = no verificable.

#### 1. Incubación

| Cifra de la auditoría | Veredicto | Valor real y cita |
|---|---|---|
| Aire 21–25 °C (óptimo micelio 24–27 °C, Chang & Miles, Royse, Przybylowicz) | CONF con matiz | El óptimo es 25 °C para todas las cepas: HB2-Chen pp. 76 y 78. Stamets, tabla de HB2-Chen p. 83: 21–27 °C. Royse: 21 °C ([HB2-Royse] p. 89). Garden City Fungi: 18–20 °C ([HB2-Chen] Tabla 9, p. 82). Hsu: 20 °C y luego 18 °C ([HB2-Chen] Tabla 7, p. 81). FungiAlly: ideal 73 °F (22,8 °C), sirve 55–75 °F (12,8–23,9 °C) y por encima de 75 °F hay sobrecalentamiento interno. El Sebaaly: 20–22 °C. Kim2009: 25 °C. Thai: 25–28 °C ([HB2-Thai] p. 114). El rango de aire 21–25 °C queda respaldado, y 18–25 °C también. |
| Núcleo ≤28 °C | NV como cifra | Ninguna fuente da un tope de núcleo. FungiAlly respalda el motivo (más de 75 °F de aire produce sobrecalentamiento interno). Chen cita 27–30 °C como práctica china de fin de corrida y la califica de conjetura (Newsletter 2001; no está en HB2). Mantener como alarma heurística. |
| HR de incubación: "no crítica" | CONF | La humedad dentro de la bolsa sellada es 95–100 %. La humedad ambiente no es crítica y puede ser 40–50 % ([HB2-Chen] p. 78; Garden City, Tabla 9, p. 82). El Sebaaly usó 50–60 %. |
| CO₂ incubación: "sin evidencia" | CORR | Sí hay evidencia: el micelio tolera >10.000 ppm y no hay que limitarlo ([HB2-Chen] p. 78; Tabla 7, p. 81; Stamets en Tabla 10, p. 83). Royse: 2.200–3.000 ppm durante el curado de 4 semanas a 19 °C, que acelera el *browning* ([HB2-Royse] p. 89). Medición en bolsa con tapón de algodón: 3,8 % ±1,3 % (Lee2012, resumen). |
| Luz de incubación: "sin evidencia" | CORR | Stamets: 50–100 lux ([HB2-Chen] pp. 76, 78 y Tabla 10, p. 83). Royse: 4 h de luz al día a 21 °C (p. 89). La luz en las primeras 3 semanas es crítica para el *browning* ([HB2-Chen] p. 76). Kim2009: 100 lux bastan para un rendimiento normal, la oscuridad total da bajo rendimiento y hongos deformes, y ≥200 lux hacen falta para un *browning* correcto (el resumen en inglés es ambiguo y el texto coreano da 200). Garden City: 10–12 h/día. |
| Duración 60 d (50–60 d Chang & Miles; 60–120 d) | CONF como valor medio, rango corregido | Stamets: 35–70 d, según cepa (Tabla 10, p. 83). Chen: 1–4 meses; cepas de 60 d frente a 90 d de maduración (pp. 75–76). Garden City: 60–90 d, con cepas de 60 y 90 d (Tabla 8, p. 82). Thai: colonización completa en 48–51 d y fructificación a 114–118 d ([HB2-Thai] p. 114). Royse con 2–3 % de inóculo mezclado: 20–25 d y luego curado fuera de bolsa ([HB2-Royse] p. 89), o 45–90 d en bolsa si no se mezcla. El Sebaaly: 72,2 d hasta el endurecimiento de la capa. Kim2009 (botellas): 30 d de colonización y 60 d de *browning*. |

#### 2. Maduración y *browning*

| Cifra | Veredicto | Valor real y cita |
|---|---|---|
| 21–40 d (heurístico, 3–6 semanas Stamets/Royse) | CONF | Royse: 4 semanas a 19 °C, con bloques fuera de la bolsa y 1–3 riegos al día ([HB2-Royse] p. 89; igual en [PSU], que dice "4 weeks"). Chen: curado de unos 30 d fuera de bolsa (p. 80). Hsu: 18 °C durante 30 d (Tabla 7, p. 81). Kim2009: el *browning* empieza a los 20–21 d y es más rápido a 25 °C que a 15 °C. FungiAlly: 7–8 semanas en total hasta madurar (incluye la colonización, no se suma). Garden City: 70 % de *browning* basta para abrir las bolsas ([HB2-Chen] p. 83). Con *browning* en bolsa el tiempo se solapa con la corrida de micelio y no se suma. |
| Luz tenue ~1,5 µmol/m²/s (nota de 2018) | NV | No se localizó la fuente. Las fuentes verificadas dan lux (Kim2009: 200 lux). |

#### 3. Inducción

| Cifra | Veredicto | Valor real y cita |
|---|---|---|
| Inmersión 12–24 h (Chang & Miles, Monte Jongas) | CORR | Royse 1997: 2–4 h a 12 °C. Stamets 1993: 24–48 h ([HB2-Chen] p. 78). Royse y Shen: 3–4 h a 12 °C (p. 89; [PSU] igual). Para oleadas posteriores: hasta 12 h la segunda y hasta 18 h la tercera (p. 90; [HB2-Chen] p. 80). Kim2009: 4 h o 15 h a 15 °C subieron el rendimiento hasta un 40 % frente a no sumergir (165 y 175 g por botella de 1.000 ml). FungiAlly: 6 h entre oleadas. El rango operativo 2–24 h está respaldado, y 48 h solo aparece en Stamets. |
| 2–4 h a 12 °C (Cenicafé) | CONF | Coincide con Royse 1997 y con Royse y Shen. La cifra es de Royse, no solo de Cenicafé. |
| 24 h en agua con hielo (El Sebaaly) | CONF | Dos remojos de 24 h en agua con hielo (temperatura no reportada), con 2 semanas de reposo entre ellos ([ElSebaaly2024]). |
| Agua 12–18 °C | CORR | Las temperaturas citadas son 12 °C (Royse), 15 °C (Kim2009) y 7–10 °C con hielo en verano ([HB2-Thai] p. 114). Rango respaldado: 7–15 °C. Los 18 °C no tienen fuente para el agua. |
| Choque frío / cepas cálidas no lo necesitan | CORR | Con *browning* en bolsa, el primer remojo no es necesario porque el bloque ya tiene agua suficiente ([HB2-Royse] p. 89). Eso resuelve la "contradicción" de la auditoría (inmersión previa en la oleada 2 pero no en la 1). FungiAlly: choque de 12–24 h en cámara fría tras 50–100 % de *browning*. Garden City: caída nocturna a unos 12 °C con fluctuación diaria ([HB2-Chen] Tabla 9 y notas, pp. 82–83). Stamets: inducción de primordios a 10–16 °C (cepas frías) o 16–21 °C (cálidas), durante 5–7 d (Tabla 10, p. 83). Choque físico (golpear, voltear) también induce (p. 78). |

#### 4. Fructificación

| Cifra | Veredicto | Valor real y cita |
|---|---|---|
| Clases: fría <10, media 10–20, cálida >20 °C (Chang & Miles) | CONF | [HB2-Chen] Tabla 2, p. 75: China <10 / 10–20 / >20 °C; Oei 2003: ~10 / 10–18 / ≥20 °C; Taiwan (Chang y Miles): 10 / 20; de amplio rango 5–35 °C. [HB2-Cap2] p. 27: cepa media 15 ±5 °C. Ojo: Chang y Miles fijan límites distintos (10 y 20 °C), así que no vale citar "10–20" sin decir la fuente. |
| 12–18 °C (cepa media); Stamets 10–21 °C | CONF con corrección | Stamets, Tabla 10 ([HB2-Chen] p. 83): cepas frías 10–21 °C y cálidas 16–27 °C. Garden City: fluctuación diaria de 13 a 20 °C. FungiAlly: 55–70 °F (12,8–21,1 °C). El Sebaaly: 16 °C. Sustrato de paja (*Handbook 2*, cap. 4, p. 105, <https://www.fungifun.org/docs/mushworld/Shiitake-Mushroom-Cultivation/mushroom-growers-handbook-2-mushworld-com-chapter04-02-05_p.105.pdf>): 17 °C, HR 90 %, 12 h de luz. 12–18 °C queda dentro de lo respaldado como rango práctico de cepa media, pero la cifra no sale como tal de ninguna fuente. |
| HR 80–92 % (Stamets 80–90 %; El Sebaaly >90 %) | CORR | Stamets da 60–80 % de HR en fructificación, con fluctuación de 70 a 90 % varias veces al día (Tabla 10, p. 83; [HB2-Chen] p. 79). La auditoría atribuía a Stamets 80–90 %, lo que no se confirma. FungiAlly: 80–95 %, y por debajo de 70 % se afecta la formación de primordios. Garden City: 85–95 % ([HB2-Chen] Tabla 9, p. 82). El Sebaaly: >90 %. La banda 80–92 % es razonable pero híbrida. |
| CO₂ ≤1.200 ppm "sin umbral publicado" | CORR | Sí hay umbral. Stamets/Chen/Hsu: <1.000 ppm ([HB2-Chen] pp. 78, 81, 83). FungiAlly: por encima de 1.000–1.200 ppm se afecta la formación de primordios, y lo ideal es <1.200. Garden City: <1.500 ppm. Thai: el CO₂ alto alarga los tallos ([HB2-Thai] p. 115). El tope ≤1.200 está respaldado por FungiAlly; 1.000 es la cifra más citada. |
| Luz 400–1.800 lux | CORR | 500–2.000 lux (Stamets; Chen pp. 78 y 83) y por debajo de 500 lux los tallos se alargan. Hsu: 500–1.000 lux. Garden City: 1.800–2.000 lux, 10–12 h al día. El Sebaaly: 2.000 lux. |

#### 5. Primera cosecha, intervalos, reposo y oleadas

| Cifra | Veredicto | Valor real y cita |
|---|---|---|
| Primera cosecha ~110 d, banda 95–150 d | CORR | Hay dos sistemas. Royse (*browning* fuera de bolsa, 2–3 % de inóculo): 20–25 d de corrida + 28 d de curado + 7–11 d tras el remojo, unos 55–65 d ([HB2-Royse] pp. 89–90; [PSU] da 9–11 d tras el remojo). El Sebaaly, 20–22 °C: 79,5 d (rango 80,2–94,2 d). Garden City (*browning* en bolsa): 60–90 d de corrida + 4–5 d hasta primordios + 6–10 d hasta madurar, es decir 70–105 d. Thai: 114–118 d hasta el inicio de la fructificación ([HB2-Thai] p. 114). Chen: cepas de 60 d y de 90 d; forzar antes de tiempo deforma el hongo (p. 75). Los 92 d del motor quedan dentro de lo publicado y no son "optimistas"; 110 d es un valor conservador razonable para Tenjo, pero ninguna fuente lo da. La banda 95–150 d solo la respaldan Thai (114–118 d) y las cifras andinas del repo. |
| Intervalo entre oleadas 30 d y reposo 21 d | CORR | Royse: del pico de una oleada al de la siguiente ~18 d ([HB2-Royse] p. 90). Stamets: tras cosechar, 30–50 % de HR a 21 °C durante 7–10 d, luego remojo ([HB2-Chen] p. 80); ciclo de cada 2–3 semanas durante 8–12 (16) semanas (Tabla 10). Thai: reposo de 7–14 d (p. 115). El Sebaaly: reposo ~2 semanas. FungiAlly: ~8 d de fructificación en bloques de segunda oleada tras 2–3 semanas fuera. Lo respaldado es 18–21 d de pico a pico y 7–14 d de reposo (21 d es el extremo alto). |
| 3 oleadas comerciales | CONF | Hsu: 2–3 hasta 4–5 ([HB2-Chen] Tabla 6, p. 81). Thai: 3–5 oleadas y 100–150 g por bolsa ([HB2-Thai] p. 115). Garden City: 2–3 oleadas, 2–3 lb por bloque. Bloques de 5–6 lb: hasta 5–6 oleadas ([HB2-Chen] p. 80). [PSU]: la sustancia sintética aporta agua para una oleada por remojo. El Sebaaly: 2. |
| Reparto 55/30/15 % | NV | Hsu da primera oleada 4–8 % o 8–17 % y segunda 4–8 % (Tabla 6), sin base clara. No se confirma. |
| EB 45–85 % | CORR | Royse: EB de 75–125 % en bloques suplementados de EE. UU. ([HB2-Royse] p. 88) y 75–125 % en [PSU]. El Sebaaly: 59,7 % (control) y 74,1 % (mejor). El rango de la app es prudente frente a Royse. |

#### 6. Fórmula

| Cifra | Veredicto | Valor real y cita |
|---|---|---|
| Salvado: tope 20 % (Moonmoon, Royse 2005/2007) | CORR | No hay un tope de 20 %. Royse: suplemento de 10–60 % del peso seco ([HB2-Royse] p. 88); [PSU]: 10–40 %. Hsu: 20–25 % con *browning* en bolsa y 35–45 % (a veces >45 %) con *browning* fuera ([HB2-Chen] Tabla 6, p. 81). El Sebaaly: 20 %. FungiAlly: 20 %. El 15–18 % del texto editorial no tiene fuente. 20 % es el valor típico, no un máximo. |
| 79 % aserrín + 20 % salvado + 1 % yeso/CaCO₃ | CONF | FungiAlly lo atribuye a Stamets, *Growing Gourmet and Medicinal Mushrooms* (79/20/1 por peso seco). Chen: "aserrín, salvado y 1 % de CaCO₃" (Oei 1996, citado en el Newsletter 2001). |
| Yeso/CaCO₃ 1 % (yeso 2–3 % "no negociable") | CORR | Hsu: yeso o sulfato de calcio 0,5–2 % ([HB2-Chen] Tabla 6, p. 81). Wu 1993: 2,5 kg de yeso + 0,5 kg de superfosfato por 100 kg de aserrín. Stamets: 5–7 lb de yeso con 100 lb de aserrín, 50 lb de astillas y 40 lb de salvado, es decir ~2,6–3,7 % (Tabla 3, p. 75). El "no negociable" no se sostiene. |
| Humedad 60 % | CONF | Royse: ~60 % ([HB2-Royse] p. 88; [PSU]). Stamets: 60 %. FungiAlly: 55–60 %. Garden City: 65 %. Thai: 60–65 %. Kim2009 (Lee2012): 63 %. El Sebaaly: 60–70 %. |
| pH inicial 5,0–6,0 | NV | Ninguna fuente accesible da un pH inicial óptimo. El Sebaaly cita 4,5–5,5 como ideal para el micelio (pH medido del aserrín: roble 5,4). Un estudio hallado solo por su resumen reporta ~4,5 ±0,5 tras la colonización; no se abrió el texto. |
| Tasa de inóculo 5 % (lote 1: 10 %) | CORR | Royse: 2–3 % del peso húmedo del sustrato, con mezcla completa ([HB2-Royse] p. 89). El Sebaaly: 2 % (20 g por kg). Ninguna fuente accesible respalda 5 % ni 10 %. La base es peso húmedo en Royse y El Sebaaly. |
| C:N óptimo ~50 (app) frente a ~40 (KB) | CORR | Chen: la relación C/N debe ser de unos 25 en la inoculación ([HB2-Chen] p. 75; sin cita primaria dentro del texto). No hay fuente accesible para 40 ni para 50. |
| Przybylowicz & Donoghue 1988 (*Shiitake Growers Handbook*) | NV | Libro no accesible en línea. Ninguna cifra de la auditoría se pudo cotejar contra él. |

### Estado de las propuestas de la sección 4

| Propuesta | Estado | Qué cambia |
|---|---|---|
| 1. Fructificación 12–18 °C / HR 80–92 % / CO₂ ≤1.200 | Parcial | T: respaldada como cepa media (10–18 o 10–20 °C según autor); mostrar la clase. HR: la banda 80–92 % es razonable (FungiAlly 80–95 %, Garden City 85–95 %), pero Stamets da 60–80 %, no 80–90 %. CO₂: respaldado (FungiAlly <1.200; Stamets <1.000). Añadir luz 500–2.000 lux, 10–12 h. |
| 2. Incubación aire 21–25 °C | Respaldada | El óptimo es 25 °C y el rango 21–25 °C coincide con Stamets y Royse (21 °C). Pueden usarse 18–25 °C. El tope de núcleo ≤28 °C no tiene fuente; es heurístico. |
| 3. Primera cosecha ~110 d, banda 95–150 d, *browning* 21–40 d | Cambia | *Browning*: 28–30 d fuera de bolsa, respaldado (Royse, Chen). Primera cosecha: 92 d no es optimista (El Sebaaly 80 d, Garden City 70–105 d); 110 d es conservador y solo Thai (114–118 d) lo respalda. Debe depender del sistema (en bolsa o fuera) y de la cepa. |
| 4. Inóculo 10 % (lote 1) | Sin fuente | Lo publicado es 2–3 % del peso húmedo (Royse) y 2 % (El Sebaaly). El 10 % del lote 1 (DEC-033) es una decisión operativa, no de literatura. |
| 6. Salvado/yeso | Cambia | 20 % de salvado es típico, no un tope (rango 10–40 %). Yeso/CaCO₃ 0,5–2 % (Hsu), con 2,5–3,7 % en Wu y Stamets. El texto editorial (15–18 % de salvado, yeso 2–3 % "no negociable") no tiene fuente. |
| 8. Inmersión 2–24 h | Respaldada | 2–4 h a 12 °C (Royse), 4–15 h a 15 °C (Kim2009), 24–48 h (Stamets), 24 h (El Sebaaly), y hasta 12–18 h en oleadas 2–3. Agua 7–15 °C. Con *browning* en bolsa la primera oleada no necesita inmersión. |

Sin fuente en esta ronda: tope de núcleo 28 °C, pH inicial, reparto 55/30/15 %, tBase 6,5 y 10 °C, C:N 40 o 50, y todo lo atribuido solo a Przybylowicz & Donoghue.

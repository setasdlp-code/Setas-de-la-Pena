# Auditoría de parámetros de shiitake (Lentinula edodes) en Setas OS — 2026-12-06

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

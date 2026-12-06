# Peritaje del modelo heurístico de EB (`analyze()`), 2026-12-05

Solo lectura: no se tocó código, catálogo ni KB. Objeto: `field-os-simulador/setas-os/substrate-analysis.js` (`EB_MODEL_VERSION = 'eb-heuristic-2'`) y los parámetros por especie de `substrate-catalog.js` (`cn_optimal`, `n_optimal`, `eb_baseline`, `eb_optimal`, `supplementation_max`).

Marco: `agronomic-claims` y `knowledge_base/AGENTS.md`. La escala de tiers usada aquí (Tier 1 = revisión sistemática o meta-análisis; Tier 2 = estudio primario revisado por pares; Tier 3 = hipótesis o inferencia; campo; no verificado) es mi lectura del addendum, que no la define con ese detalle. Ver la sección de limitaciones.

## 0. Resumen

1. No encontré ningún meta-análisis cuantitativo que relacione C:N, N total, lignocelulosa y EB. Solo hallé estudios primarios y revisiones narrativas. La afirmación «C:N y N predicen la EB con peso 60/40» **no tiene sustento en la literatura consultada**. Es una heurística de diseño (Tier 3).
2. La forma funcional (exponente 1,5; pesos 0,6/0,4; EB lineal entre `eb_baseline` y `eb_optimal`) no tiene base empírica localizable. Es una convención de ingeniería, sin fuente ni validación.
3. Las magnitudes de penalización (×0,45; ×0,80; ×0,85; ×0,90; ×0,95; coeficientes de pH, aireación y digestibilidad) no tienen fuente. Una de ellas tiene un problema de lógica interno (ver §3.1).
4. Los predictores con respaldo más fuerte en las fuentes leídas no están en el modelo, o entran solo de forma indirecta: celulosa/lignina/composición lignocelulósica, compactación o densidad (oxígeno), y el tipo de material lignocelulósico en sí.
5. Ningún cambio a `analyze()` puede validarse hoy. No hay corpus de campo (`ground-truth-fixtures.json`), así que `npm run perito:regression` no puede pasar. Las propuestas de §4 quedan como hipótesis a validar, no como cambios.

## 1. ¿Predicen C:N y N total la EB, y con qué peso?

### Fuentes leídas completas (WebFetch, texto íntegro)

| # | Fuente | Qué aporta | Tier |
|---|---|---|---|
| A | Picornell-Buendía et al., *Mycology* 2016;7(2):53-63 (PMC6059135). *P. ostreatus*, sustrato gastado + paja + salvado 0/600/1200/1800 g por bolsa, n=6 | Rango de C:N 27,7–129 y de N 3,6–16,4 g/kg. **Correlaciones de Pearson con EB:** celulosa +0,864; grasa bruta −0,877. El **N total correlaciona con el índice de germinación (−0,838)**, no se reporta contra EB. Regresiones: EB = 87,5 − 5,3·grasa (R² aj. 74 %); el índice de germinación se explica con celulosa (R² aj. 70 %). Más salvado redujo germinación, rendimiento y EB; el autor lo atribuye a compactación y difusión de O₂. Solo el sustrato gastado + 600 g salvado mejoró. EB 0,2–65,5 % (controles comerciales 95–115 %) | Tier 2 |
| B | Abou Fayssal et al., *Scientifica* 2020 (PMC7407021). *P. ostreatus*, paja vs. poda de olivo, n=10 por tratamiento | C:N 44–74. BE 105,0 / 80,3 / 54,1 %, **BE no significativa (p=0,09)**. Lignina inicial 7,3 → 19,3 %. El tratamiento con más lignina fructificó antes pero rindió menos. La sustitución de paja con mucha poda de olivo no colonizó | Tier 2 |
| C | Abou Fayssal et al., *PLoS One* 2021 (PMC8462683) (leído hasta el carácter 100 000 de 103 568). *P. ostreatus*, paja + café gastado + poda de olivo, n=10 | C:N 69 / 46 / 59 → BE 105,0 / 95,3 / 101,7 %, **sin diferencia significativa (p=0,771)**. **C:N 26 y 37 (S4, S5): colonización del 50 % y cero cosecha**; los autores sugieren el C:N bajo como causa. La pérdida de lignina fue 53,5 / 26,3 / 46,2 %, pero con BE similar | Tier 2 |
| D | Mixing oak and eucalyptus sawdusts… *L. edodes*, PMC11575786, n=6 bolsas por tratamiento | Aserrín de roble: N 0,48 %, C:N 110, lignina 29,2 %, pH 5,4. Eucalipto: N 0,27 %, C:N 215, lignina 39,3 %, **pH 4,2**. Maple: N 0,25 %, C:N 227, lignina 21,6 %. Todas con 20 % de salvado (800:200). BE: roble 59,7±9,3; **eucalipto 65,0±6,2** (>control); maple 45,1±0,8; **eucalipto+roble 74,1±3,7**; maple+roble 52,5±9,0; eucalipto+maple 57,5±10,9. No reporta contaminación. El texto y la tabla se contradicen sobre el retraso de colonización con eucalipto | Tier 2 |
| E | Spawn de mijo suplementado en *L. edodes* sobre paja pasteurizada, PMC4166270, 4 cepas × 3 spawns, 10 bolsas | Una sola dosis (8,8 % de salvado en el spawn): BE 77,8 → 188,3 %. **La cepa explica un rango de 66–320 %.** No reporta C:N ni N del sustrato. Efecto de cepa y spawn mucho mayor que cualquier ajuste fino | Tier 2 |

### Fuentes parciales (solo resúmenes de búsqueda; no leídas completas, usar con cautela)

- Estudio PeerJ 2025 de nano-suplementación en shiitake (peerj.com/articles/18622): el acceso fue bloqueado (HTTP 403). Solo se vio el resumen.
- Estudio japonés (Gisusi/Harada/Togashi, *J Wood Sci*) de salvado 0–12,5 % y contaminación por *Penicillium*: el texto estaba tras un login. **Es la fuente más prometedora para la pregunta 3 y quedó sin leer.**
- Estudio de 2000 con okara/salvado de arroz/de maíz al 5–35 % en aserrín de shiitake: solo resumen. Reporta que el N del medio se traslada al N del cuerpo fructífero y que un N alto vuelve la seta blanda. No da curva de EB.
- Estudio de *P. ostreatus* sobre mezclas con correlaciones positivas de rendimiento con celulosa, lignina y fibra (r² ≈ 0,6–0,7): solo resumen de búsqueda.
- Estudio de café gastado: la EB cae con más lignina inicial y sube con más lignina degradada. Solo resumen de búsqueda.

### Lectura de las fuentes completas

1. **Ninguna fuente leída muestra que C:N o N total expliquen la EB de forma continua.** Los autores de A, B y C usan estas variables para describir los sustratos. En A, el N se asocia fuertemente con la germinación, no con la EB; la EB se asocia con celulosa y grasa. En B y C, dentro de un rango C:N de 44–74 (B) o 46–69 (C), la BE **no difiere significativamente**.
2. **Lo que sí aparece, consistente en B y C, es un umbral de fallo, no una curva.** Con C:N ≤ ~37 (≤ 26 en C), *P. ostreatus* no colonizó (C), y en A con N ≥ ~16 g/kg y C:N ~28 la EB fue 0,6 %. Es un efecto de «todo o nada» (colonización fallida), no una pérdida gradual de 1−|x−ideal|^1,5.
3. **Peso relativo 60/40:** no existe base. C:N y N medio están matemáticamente acoplados (el C:N sube cuando el N baja), así que el modelo cuenta dos veces la misma señal. Las fuentes no permiten separar sus efectos.
4. **Predictores más fuertes en estas fuentes** (todos observacionales, n pequeño, sin control de confusores):
   - Celulosa del sustrato (r = +0,86 con EB, A) y composición lignocelulósica en general (revisión de búsqueda: lignina inicial negativa, lignina degradada positiva).
   - **Compactación/densidad aparente y difusión de O₂** (A: más salvado, menos EB, atribuido a compactación). El modelo solo lo aproxima con `aerF`, a partir de una lista fija de ingredientes «densos».
   - **Tipo y mezcla del material**: D muestra BE 45–74 % con la misma suplementación del 20 %, según la especie de aserrín. Es un efecto de ingrediente que C:N y N medio no capturan.
   - **Cepa y spawn** (E: 66–320 %). Domina cualquier ajuste de receta.
   - Humedad, tasa de inóculo, tratamiento térmico y número de oleadas: **no encontré en las fuentes leídas un efecto cuantificado y separable de estas variables.** Solo B reporta oleadas (3,0 / 2,0 / 1,3) y asocia la menor producción con menos oleadas, sin análisis causal. Tratamiento térmico: el modelo usa un indicador binario (`requires_sterilization`), pero ninguna fuente leída lo compara con un control.

Conclusión de la pregunta 1: Tier 3 (hipótesis) para «C:N y N predicen la EB». Es plausible como regla de aptitud (umbral de colonización) y no sustentado como predictor continuo con peso 60/40.

## 2. Forma funcional

- **Exponente 1,5 y semirrango:** `cF = 1 − (|cn − ideal| / ((max−min)/2))^1,5`. Con esta forma, a media desviación del semirrango el factor vale 0,65, y en el borde del rango declarado vale 0. Es decir, el modelo declara EB base en `cn_optimal.min/max` y no tiene fuente para ese rango como punto de EB nula. No encontré fuente para el exponente.
- **Rango asimétrico:** `ideal` no está en el centro de [min,max] (shiitake 35–70, ideal 50; semirrango 17,5 pero el lado bajo mide 15). El `(max−min)/2` simétrico trata mal los dos lados.
- **EB = baseline + (óptimo − baseline)·(0,6·cF + 0,4·nF):** con cF=nF=0 el modelo entrega `eb_baseline`, un valor positivo (p. ej. 90 % en orellana gris). La evidencia muestra el caso opuesto cuando se sale del rango: **EB cercana a cero por falla de colonización** (A: 0,2–0,6 %; C: sin cosecha). La función no puede representar ese colapso; subestima el riesgo en extremos.
- **Curva de respuesta a la suplementación:** las fuentes leídas sugieren una respuesta no monótona con un máximo y caída posterior (A: la EB baja con más salvado, por compactación y N alto; E: efecto positivo con una dosis única, sin serie). Ninguna da el óptimo. El modelo no incluye la dosis de suplemento como variable continua, solo el umbral `supplementation_max` en dos escalones.
- **N óptimo ~1,5 %:** en D el aserrín tiene 0,25–0,48 % de N y con 20 % de salvado la mezcla queda en el orden de 0,6–0,9 % (estimación mía, no reportada por el artículo: ~80 % de aserrín con 0,48 % de N + ~20 % de salvado con ~2,4 % de N; no verificada). Eso corresponde al rango de `n_optimal` del shiitake (0,6–1,2), no a 1,5 %. El valor 1,5 % es el ideal de orellana blanca y melena de león, no un óptimo general.
- **Inhibición por N alto:** A (N 16 g/kg → EB 0,6 %) y el estudio japonés/de 2000 (N alto → seta blanda) son consistentes con un efecto adverso a N alto. El tamaño no es transferible a otras especies ni sustratos.
- **Forma que sugiere la evidencia (Tier 3):** una función de aptitud con **zona de colapso** (colonización) en los extremos y una meseta amplia dentro de un rango, en lugar de una campana continua con piso positivo. Sin datos de campo no se puede ajustar.

## 3. Magnitudes de penalización

| Penalización | Código | Respaldo encontrado | Observación |
|---|---|---|---|
| Trichoderma ×0,45 (N > 1,15·nMax, receta sin sobre-suplementación) | `trichoderma=true; eb*=.45` | **Ninguno.** No leí una fuente que cuantifique pérdida de EB por contaminación a N alto. La fuente más relevante (japonesa, salvado vs. *Penicillium*) no fue accesible | Tier 3 |
| N alto con sobre-suplementación ×0,80 | `eb*=.80` | Ninguno | Ver §3.1 |
| Sobre-suplementación sola ×0,85 | `else if(needsAutoclave) eb*=.85` | Ninguno. A es cualitativamente consistente (más salvado, menos EB) pero con otro mecanismo (compactación) y sin dosis ajustables | Tier 3 |
| Incompatibilidad ×0,90 | `incompat.length` | Ninguno; lista de compatibilidad por especie del catálogo | Tier 3 |
| Balance fuera de 95–105 % ×0,95 | `EB_PENALTY_BALANCE_BAND` | Es una penalización por error de captura, no agronómica | Tier 3 (no biológica) |
| pH: ×(1−0,12·Δ) bajo el mínimo (piso 0,70), ×(1−0,10·Δ) sobre el máximo (piso 0,80) | `phF` | Ninguno. D: el eucalipto con pH 4,2 igualmente dio BE 65 % (> control con pH 5,4), lo que contradice un castigo fuerte por acidez en shiitake. Además `avgPh` es un promedio ponderado de pH de ingredientes, no el pH medido del sustrato mezclado | Tier 3 |
| Aireación ×0,85 / ×0,93 | `aerF` | Respaldo cualitativo en A (compactación y difusión de O₂). Magnitud sin fuente; el umbral usa una lista fija de ingredientes y no la densidad medida | Tier 3 |
| Digestibilidad hasta ×0,85 | `digF` | Ninguno. La excepción para shiitake/reishi (F-19) evita aplicarla a degradadores de lignina, coherente con D | Tier 3 |
| CV 18 % + 5/5/4/8/10 puntos (tope 40 %; 50 % con Trichoderma) | `ebCvVal` | **La literatura leída da desviaciones de ~5–45 % entre bolsas del mismo tratamiento** (D: CV 6–19 %; B: ±26–33 % en la paja). El 18 % base es del orden correcto, pero los incrementos no tienen fuente | Tier 3 |

### 3.1 Observaciones de lógica interna (no son hallazgos de literatura)

1. **Inversión de severidad.** `needsAutoclave` se define como `suppEffectiveP > supplementation_max`, no como «la receta se esterilizará». Con N alto y **sin** sobre-suplementación, el modelo aplica ×0,45 (Trichoderma). Con N alto **y** sobre-suplementación, aplica solo ×0,80 (y sube el umbral de N a 1,2·nMax). Una receta con más suplemento recibe una penalización más suave, aunque el nombre de la variable sugiere que la lógica asume esterilización. Es un acoplamiento de dos conceptos distintos (dosis de suplemento y tratamiento térmico) y conviene revisarlo con el responsable del modelo.
2. **El modelo no distingue tratamiento térmico real.** El sustrato se castiga igual si el lote se esteriliza o se pasteuriza; el estado real de esterilización de la receta no entra en `analyze()`.
3. **Piso `eb_baseline` positivo** (ver §2) y penalizaciones multiplicativas pequeñas hacen que EB nunca caiga a ~0 salvo con trichoderma. Las fuentes A y C muestran fallos de colonización con EB ≈ 0.

## 4. Propuestas priorizadas

Ninguna se aplica sin `npm run perito:regression` con corpus de campo. Hoy solo existe `ground-truth-fixtures.example.json`, así que cualquier cambio sería «no validado» y requiere aprobación humana explícita. Estas propuestas son hipótesis y datos a recolectar.

| Prioridad | Propuesta | Evidencia y tier | Dato de finca necesario para validarla |
|---|---|---|---|
| 1 | **Medir y registrar en cada lote:** pH y humedad finales de la mezcla, densidad aparente de la bolsa, tasa de inóculo real, si hubo esterilización o pasteurización, número de oleadas y peso por oleada, y contaminación (sí/no, tipo, día). Es lo que falta para cualquier calibración | A (compactación, N total vs. germinación), B (oleadas), D (rangos de pH) | Mínimo ~20 lotes por especie y familia de sustrato con receta, tratamiento térmico, cepa y EB real (ver `docs/agents/ground-truth-corpus.md` y ADR-0007 para los criterios de `high` en la escala B) |
| 2 | **Reemplazar el piso `eb_baseline` por un umbral de aptitud** (si C:N o N están fuera de un rango de colonización, EB ≈ 0 o «no apto») en lugar de EB positiva | A y C (C:N ≤ 37 o N ~16 g/kg → colonización fallida o EB 0,6 %). Tier 2, solo *P. ostreatus*, 2 grupos de autores. Para otras especies: Tier 3 | Lotes deliberadamente en los bordes del rango (diseño experimental con control y réplicas ≥ 3, `experiment-model.js`), incluyendo fallos |
| 3 | **Separar «dosis de suplemento» y «esterilización»** (corregir §3.1) y modelar la dosis de salvado como curva con máximo, no como umbral | A (más salvado → menos EB por compactación). Tier 2, una especie, sin dosis intermedias finas | Serie de dosis (p. ej. 0/10/20/30 %) por especie con tratamiento térmico fijo y declarado |
| 4 | **Añadir un término de celulosa/lignina medidos o de catálogo** (en lugar de «digestibilidad» genérica `dig`) para *Pleurotus*; no aplicar a degradadores de lignina | A (celulosa r=+0,86 con EB), B y C (lignina). Tier 2, observacional, n≤12 por estudio, sin control de confusores | Análisis proximal de ingredientes locales (celulosa, hemicelulosa, lignina) y EB por lote |
| 5 | **Efecto de especie de aserrín/eucalipto como ingrediente propio**, no mediado por C:N | D: eucalipto solo 65 % vs. roble 59,7 %; mezcla 74,1 %. Tier 2, un estudio, n=6, pH 4,2 sin penalización aparente | Lotes de shiitake con eucalipto de Tenjo contra control, con 3+ réplicas y registro de contaminación |
| 6 | **Rehacer la banda de incertidumbre con la dispersión observada** (CV por especie y familia) en lugar de incrementos fijos | D (CV 6–19 %), B (hasta ~30 %). Tier 2/3 | Misma tabla del punto 1; calibración fuera de muestra (criterio 4 de ADR-0007) |
| 7 | Revisar el exponente 1,5, los pesos 0,6/0,4 y el semirrango asimétrico | Sin evidencia. Tier 3 | Ajuste solo cuando haya corpus; no hay base para cambiarlos antes |

## 5. Limitaciones del peritaje

- No encontré meta-análisis; **no puedo afirmar que no existan**, solo que mi búsqueda (WebSearch con pocas consultas) no los devolvió.
- Cinco fuentes se leyeron completas con WebFetch, que resume con un modelo pequeño; las cifras de este informe son las que ese lector extrajo y no las verifiqué contra los PDF originales. Una de ellas (C) se leyó hasta el carácter 100 000 de 103 568. Fuentes clave (PeerJ 2025, estudio japonés del salvado, Nature Sci Rep 2023) estaban tras bloqueo y quedaron sin leer.
- Ningún estudio leído es un diseño factorial que aísle C:N de N total. Las correlaciones entre composición y EB provienen de pocos tratamientos con composición confundida.
- No se ejecutó código ni pruebas; los comentarios de §3.1 son lectura del texto de `analyze()`.
- Esto es un insumo de investigación, no un cambio de parámetro canónico. Ninguna de las cifras citadas se debe copiar a `KB_SPP` ni a un SOP sin la ruta de autorización de `knowledge_base/AGENTS.md`.

## Fuentes

- [Picornell-Buendía et al. 2016, Mycology 7(2)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6059135) (leída completa)
- [Abou Fayssal et al. 2020, Scientifica](https://pmc.ncbi.nlm.nih.gov/articles/PMC7407021) (leída completa)
- [Abou Fayssal et al. 2021, PLoS One](https://pmc.ncbi.nlm.nih.gov/articles/PMC8462683) (leída casi completa)
- [Mixing oak and eucalyptus sawdusts, L. edodes](https://pmc.ncbi.nlm.nih.gov/articles/PMC11575786) (leída completa)
- [Spawn suplementado en L. edodes, PMC4166270](https://pmc.ncbi.nlm.nih.gov/articles/PMC4166270) (leída completa)
- [PeerJ 2025, nano-suplementación en shiitake](https://peerj.com/articles/18622) (no accesible)
- [Estudio japonés de salvado vs. Penicillium, J Wood Sci](https://jwoodscience.springeropen.com/counter/pdf/10.1007/s10086-005-0758-z.pdf) (no accesible)

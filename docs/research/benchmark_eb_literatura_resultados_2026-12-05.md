# Benchmark exploratorio de EB: modelo vs. literatura (2026-12-05)

**Alcance.** Benchmark exploratorio, NO validación de campo. Son 17 tratamientos evaluables de 9 estudios, con cepas, procesos, número de flushes y denominadores distintos a los de Tenjo. No sustituye `ground-truth-fixtures.json`, no satisface `perito:regression` y no aprueba cambios de modelo. Cada estudio aporta tratamientos correlacionados (misma cepa y laboratorio), por lo que el n efectivo es menor que 17.

- Entradas propuestas: `docs/research/benchmark_eb_literatura_propuesto_2026-12-05.json` (el benchmark original no se tocó).
- Modelo: `A.analyze(recipe, sKey).eb` de `substrate-analysis.js` (versión del árbol de trabajo). Error = modelo − reportado (puntos porcentuales; sesgo positivo = el modelo sobreestima).
- Las 24 entradas fueron leídas en texto completo (`verification: full_text`). No hay entradas solo de abstract; las que se encontraron solo en abstract/snippet (p. ej. Wu 2019, Zied 2019, Fufa 2021, Hasan 2015) se descartaron o no se pudieron abrir (403/captcha), no se incluyeron.

## Resultado agregado (useInMetrics = true, todas full_text)

| Grupo | n | MAE (pp) | Sesgo medio (pp) |
|---|---|---|---|
| Todas las evaluables | 17 | 37,9 | +34,2 |
| Sin Carvalho 2012 (banano, 4) | 13 | 23,5 | +18,8 |
| abstract (separado) | 0 | n/a | n/a |

## Error por especie (modelo)

| sKey | n | MAE | Sesgo | Lectura |
|---|---|---|---|---|
| p_ostreatus_gris | 8 | 62,8 | +56,5 | Dominado por banano (+64 a +103) y Miśkiewicz (+38 a +59, un solo flush). Abou Fayssal: -25 |
| p_eryngii | 3 | 3,1 | -0,9 | Solo paja de arroz sin suplemento; las 3 cepas dan 60-69 % y el modelo 62,6 |
| p_djamor_rosa | 3 | 13,4 | +13,4 | Paja de arroz, aserrín de caucho y tusa, con compostaje previo no modelado |
| lions_mane | 1 | 10,6 | +10,6 | Un solo estudio |
| enoki | 2 | 40,8 | +40,8 | Aserrín de álamo, con o sin salvado; el modelo no ve el castigo del sustrato de madera para enoki |
| shiitake / nameko / reishi | 0 | n/a | n/a | Nameko: 3 entradas con `useInMetrics:false` (proxy harina de maíz); error -53, -27, +2 |

Reportados (excluidos de métricas, solo informativo): Gebru 2024 (BE 200-209 %, denominador dudoso; modelo 80, error -120/-129), Baştuğ 2022 eryngii (soya añadida sin cantidad; error +50/+28).

## Detalle por entrada (evaluables)

| id | EB lit. | EB modelo | Error |
|---|---|---|---|
| aboufayssal2021-paja-trigo-100 | 105,0 | 80,0 | -25,0 |
| miskiewicz2025-paja-trigo-100 | 41,9 | 80,0 | +38,1 |
| miskiewicz2025-paja-70-salvado-30 | 45,3 | 104,3 | +59,0 |
| miskiewicz2025-paja-70-afrecho-30 | 54,3 | 96,6 | +42,3 |
| carvalho2012-pseudotallo-thapmaeo | 61,5 | 125,8 | +64,3 |
| carvalho2012-pseudotallo-caipira | 32,2 | 125,8 | +93,6 |
| carvalho2012-hoja-pratana | 12,0 | 115,2 | +103,2 |
| carvalho2012-pseudotallo-hoja-pratana | 44,2 | 120,9 | +76,7 |
| moonmoon2010-paja-arroz-pe-1/2/3 | 68,7 / 61,5 / 60,4 | 62,6 | -6,1 / +1,1 / +2,2 |
| nguyen2025-paja-arroz | 38,5 | 48,4 | +9,9 |
| nguyen2025-aserrin-caucho | 37,3 | 45,7 | +8,4 |
| nguyen2025-tusa-maiz | 33,2 | 55,0 | +21,8 |
| chutimanukul2023-hericium-caucho-3-1-1 | 42,6 | 53,3 | +10,6 |
| tuga2025-enoki-alamo-100 | 6,8 | 56,4 | +49,6 |
| tuga2025-enoki-alamo-80-salvado-20 | 20,2 | 52,1 | +31,9 |

## Observaciones (hipótesis, no conclusiones)

1. El modelo sobreestima en promedio, con 15 de 17 errores positivos. Es coherente con que varios estudios reportan solo el primer flush (Miśkiewicz, Carvalho, Moonmoon, Chutimanukul) y el modelo apunta a ciclo completo; no se separó ese efecto.
2. El suplemento de salvado sube el EB del modelo (+24 pp en paja de trigo 70/30) pero en Miśkiewicz sube solo +3,4 pp. La respuesta al suplemento es lo que peor se reproduce.
3. Residuos de banano: el modelo da 115-126 % frente a 12-62 % medidos. Es el mayor error aislado y merece revisión de los parámetros de `pseudotallo_platano` y `hoja_platano` (el residuo pudo estar fresco o seco al formular; no informado).
4. Madera sin suplemento o con 20 % salvado para enoki: error +32 a +50. Faltan estudios de enoki sobre sustratos viables (corteza/mazorca) en INGS.
5. La paja de arroz para eryngii queda bien (error medio -1), pero son 3 cepas del mismo laboratorio.

## Cobertura y límites

- **Pleurotus (ostreatus/eryngii/djamor):** 14 entradas evaluables, 1 menos que la meta de 15. Hay 16 si se cuentan las dos de Baştuğ, que quedaron `useInMetrics:false`. El cuello de botella es que la mayoría de los estudios usan ingredientes ausentes de INGS (semilla de algodón, olivo, residuos de maní, paja de teff, ramio) o no dan la receta completa (Zied 2019).
- **Hericium:** 1 entrada (meta ≥2 no cumplida). Lu 2024 (control con viruta de madera no identificada, sacarosa y superfosfato) se descartó; sirve de referencia: BE 92,5 control / 89,1 con paja de arroz + tusa.
- **Flammulina:** 2 entradas (misma publicación).
- **Pholiota nameko:** 3 entradas, todas con proxy; sin métricas.
- **Ganoderma:** 0 entradas. Carvalho 2015 (eucalipto ± 20 % salvado) da BE de 0-6,7 % pero base seca de hongo y valores solo en figura. Ninluam 2016 (bagazo vs. aserrín de caucho + salvado de arroz) también solo en figura.
- No se pudieron abrir en texto completo por 403/captcha: Fufa 2021, Hasan 2015, MDPI de enoki, JoF 12-00432, entre otros.
- Denominadores: todos son fresco/seco-sustrato salvo Carvalho 2015 (Ganoderma, fuera del benchmark). La base (seca/húmeda) de los % de receta no está declarada en la mayoría de los artículos; se tomó como base seca por defecto y se anotó en `notes`.
- Cepas, tamaño de bolsa, ciclos y suplementos menores (cal, CaCO3) no están modelados; los pretratamientos (compostaje en Nguyen, remojo en cal) tampoco.

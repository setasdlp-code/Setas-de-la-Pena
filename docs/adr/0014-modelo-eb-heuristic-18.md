# ADR-0014: Modelo de EB `eb-heuristic-18` — cola continua del factor y peso del C:N en degradadores de lignina

Status: Accepted
Date: 2026-12-18
Amends: ADR-0012 (C2)

## Contexto

`analyze()` interpola la EB entre `eb_baseline` y `eb_optimal` con dos factores, uno
por C:N y otro por N, combinados 0,60 / 0,40. Desde C2 (`eb-heuristic-15`) cada factor
medía la distancia al ideal contra el semirrango de su lado y se recortaba en 0:

```js
cF = Math.max(0, 1 - (|cn - ideal| / semirrango) ** 1.5)
```

Dos defectos de esa forma, visibles en el benchmark de literatura:

1. **Corte en el borde.** El factor llega a 0 exactamente en el extremo del rango y
   sigue en 0 por lejos que esté el valor. Una receta con C:N un punto fuera del rango
   recibía el mismo crédito que una con C:N 300, y su EB caía al piso `eb_baseline`.
   Los extremos del rango son juicio experto registrado en la KB, no una medición: el
   corte no tiene respaldo y además hace discontinua la derivada justo donde caen los
   bloques de madera.
2. **El C:N total no ordena los sustratos leñosos.** El Sebaaly et al. 2024 midió, con
   el mismo 20 % de salvado y la misma cepa, EB 59,7 % en roble (C:N 110) y 65,0 % en
   eucalipto (C:N 215), sin diferencia significativa entre ambos. En un degradador de
   lignina la N útil la aporta el suplemento y la madera es una reserva de carbono de
   ciclo largo, así que pesar el C:N total al 0,60 castigaba el eucalipto sin base.

Métricas de la revisión anterior (`eb-heuristic-17`, 4 observaciones de 2 estudios,
solo shiitake): error medio 10,2 pp por caso, máximo 18,0, error firmado −5,9 pp
(subestimación sistemática), 2 de 4 resultados dentro de la banda visible.

## Decisión

Dos cambios en `substrate-analysis.js`, publicados como `eb-heuristic-18`:

- **C8 — cola continua.** Dentro del rango se conserva la curva anterior, escalada al
  tramo `[FACTOR_TAIL_FLOOR, 1]`; fuera del rango el factor decae
  `FACTOR_TAIL_FLOOR · exp(-FACTOR_TAIL_DECAY · (d - 1))`, con `d` en semirrangos.
  Monótona, continua en el borde y estrictamente decreciente fuera: C:N 71 y C:N 300 ya
  no empatan. Constantes 0,35 y 1,0, valores redondos a propósito: con cuatro
  observaciones no se justifica un ajuste fino.
- **C9 — peso del C:N en degradadores de lignina.** Para `shiitake`, `reishi` y
  `lions_mane` el factor de C:N pesa 0,40 y el de N 0,60; en el resto sigue 0,60 / 0,40.

Consecuencias derivadas:

- `ebAtFloor` pasa de «ambos factores en 0» a «ambos factores en la cola», que es la
  misma condición operativa (la cifra se acerca al piso de la especie).
- Nueva bandera `ebExtrapolated`: C:N o N fuera del rango publicado. El diagnóstico
  avisa de que en esa región la EB sale de una extrapolación y sirve para comparar
  recetas, no como pronóstico del lote.

## Efecto medido

Benchmark de literatura (`npm run perito:literature`, mismas 4 observaciones):

| Métrica | `-17` | `-18` |
|---|---:|---:|
| Error medio por caso (pp) | 10,2 | 6,8 |
| Error máximo (pp) | 18,0 | 8,9 |
| Error firmado (pp) | −5,9 | −0,9 |
| Dentro de la banda visible | 2 / 4 | 4 / 4 |
| Error medio por estudio (pp) | 7,2 | 5,5 |
| Ancho medio de banda (pp) | 28,3 | 29,0 |

Ningún tratamiento empeora: los cuatro bajan o quedan igual, así que la compuerta de
5 pp por tratamiento no se invoca y no hay justificaciones nuevas.

`perito:drift` contra `main` (58c6abd): las 27 recetas de referencia se mueven, todas
al alza, entre +0,1 y +13,3 EB; el mayor desplazamiento está donde el C:N quedaba
fuera de rango (`shiitake_microlote_pellets_v1` 53,7 → 66,9; `paja` 92,0 → 105,3;
`hojarasca` 92,4 → 102,4). Seis presets cambian de score y uno de status
(`platano`, needs_work → good). Los presets no tienen EB medida: el reporte dice que
la salida se movió, no que acierte más.

## Lo que esto no es

El orden dentro de estudio sigue en 1 de 3 pares: el modelo mantiene roble por encima
de eucalipto, al revés que la publicación, y no representa la sinergia de la mezcla
roble + eucalipto (74,1 % publicado, la más alta de las tres). Nada en el catálogo
distingue esas maderas salvo el C:N, de modo que ordenarlas exigiría una propiedad que
hoy no se mide. Queda registrado como límite, no corregido.

**Validado solo contra literatura.** `ground-truth-fixtures.json` sigue sin existir y
`perito:regression` sale 1 (`NO_CORPUS`): cuatro tratamientos de dos estudios, con
cepas, procesos y denominadores ajenos a Tenjo, no acreditan exactitud local. El
cambio está **no validado con corpus de campo**; con los primeros lotes se evalúa
contra campo y se revierte si empeora.

## Verificación

Unit 2451 en verde, gates 19 en verde, bundle reconstruido con `node build.js`,
`formulador-baseline.fixture.json` regenerado (68 líneas: EB y score de las recetas de
referencia).

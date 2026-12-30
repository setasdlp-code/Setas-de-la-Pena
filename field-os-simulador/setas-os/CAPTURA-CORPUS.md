# Captura del corpus de EB real desde Bitácora

Cómo se pasa de los lotes registrados en la app al archivo con el que
`npm run perito:regression` mide si un cambio del modelo predice mejor o peor, y
cómo se publica la conciliación al corte que exige
[`PERITO-VALIDACION.md`](./PERITO-VALIDACION.md).

Hoy `npm run perito:regression` sale con código 1 y el mensaje `NO_CORPUS`:
`ground-truth-fixtures.json` no existe porque todavía no hay lotes cerrados con
resultado. Esto no es una falla del arnés; es el estado real de la evidencia.

## Las dos preguntas, que no son la misma

| | Corpus (`ground-truth-fixtures.json`) | Censo (conciliación al corte) |
|---|---|---|
| Qué responde | Si un cambio de software movió la predicción, y hacia dónde | Cuántos lotes sostienen una afirmación prospectiva |
| Qué admite | Cualquier lote con cierre válido y receta evaluable | Solo pares con pronóstico congelado **antes** del resultado y cronología acreditada |
| Para qué sirve | Compuerta de regresión en cada PR | El informe de exactitud local |

Un lote cuyo resultado se conoce pero cuyo pronóstico nunca se congeló entra al
corpus y **no** cuenta como par prospectivo: el número contra el que se compara
se reconstruyó después de saber el resultado. Por eso el mismo comando publica
las dos cosas por separado, y por eso el censo no filtra el corpus.

## Lo que la app tiene que haber guardado

Un lote llega a **categoría E** (par prospectivo válido) solo si cumple las
cuatro cosas. Si falta alguna, el censo dice cuál.

1. **Pronóstico congelado.** `forecastSnapshot` (esquema `setas.eb-forecast.v1`),
   que el Formulador escribe al crear el lote desde una receta balanceada. Un
   lote creado a mano en Bitácora no lo tiene: cae en categoría A. Guarda el
   centro y los extremos **que el usuario vio**, no la banda interna de
   `analyze()`, y la versión del modelo que los produjo.
2. **Cierre confirmado.** `lifecycleState` en `closed`, `completado` o `cerrado`,
   `peseSeco` positivo y cosechas con `id` y `pesoFresco`. Una cosecha parcial no
   es un cierre: cae en B. Un cero solo cuenta con
   `outcome: {status:'completed-zero-yield', verified:true}` — la ausencia de
   registros no acredita un cero.
3. **Cronología completa.** `forecastRecordedAt`, `firstOutcomeAt` y
   `outcomeAvailableAt`, y en ese orden: captura ≤ registro < primer resultado ≤
   disponibilidad ≤ corte. Si falta una marca, D por cronología incompleta; si el
   orden es imposible —el resultado se conoció antes de anotar el pronóstico—, D
   por cronología imposible.
4. **Evidencia externa.** Un archivo que acredite esas marcas desde una fuente
   distinta del propio documento del lote. Sin él todo lote se queda en D: la
   fecha que el lote declara de sí mismo no acredita nada.

## Procedimiento

### 1. Exportar el respaldo

En Setas OS, panel **Ensayos y respaldos** → **Exportar respaldo**. Descarga
`setas-ensayos-AAAA-MM-DD.json` con las colecciones de Bitácora
(`sdp_bit_lotes`, `sdp_bit_cosechas`) y los eventos de campo pendientes. Conserva
una copia fuera del equipo: es el registro primario.

### 2. Fijar el corte y armar la verificación externa

El corte se fija **antes de mirar ningún error**, en UTC. Con él se arma el
archivo de verificación, una fila por lote, desde el libro de cosechas, los
tiquetes de báscula o las marcas de servidor — nunca copiando lo que el propio
lote dice de sí mismo:

```json
[
  {
    "loteId": "L-2026-014",
    "forecastRecordedAt": "2026-10-01T15:00:00Z",
    "firstOutcomeAt": "2026-11-05T12:00:00Z",
    "outcomeAvailableAt": "2026-12-01T12:00:00Z",
    "ebReal": 72,
    "source": "libro de cosechas, tiquete de báscula 4412"
  }
]
```

A la fila del ejemplo hay que añadir `forecastSnapshot` con el objeto completo archivado independientemente al registrar el pronóstico. Sin esa copia o sin un valor explícito de `ebReal`, el registro anterior sigue siendo legible pero no acredita un par prospectivo. Un cero debe coincidir exactamente. El programa comprueba coincidencia, la persona responsable comprueba independencia y autenticidad. Conservar los archivos originales, el corte y la revisión Git para repetir el informe.

Con `--asof` el corpus de regresión también excluye resultados sin `outcomeAvailableAt` o disponibles desde el instante de corte. Este filtro protege el conjunto histórico usado como entrada. El censo incluye los inscritos y clasifica sus resultados al corte. Conciliar identificadores duplicados antes de ejecutar.

Las tres marcas se comparan exactas y `ebReal` con 0,05 pp de tolerancia, que es
redondeo y no una diferencia de registro. Una fila sin `source`, duplicada o sin
`loteId` detiene la corrida: conciliar primero.

### 3. Construir

```sh
cd field-os-simulador/setas-os
node build-ground-truth-corpus.js \
  --bitacora=~/Descargas/setas-ensayos-2026-12-22.json \
  --verificacion=~/verificacion-corte-2026-12-22.json \
  --asof=2026-12-22T00:00:00Z \
  --dry-run
```

`--dry-run` no escribe: sirve para leer el censo antes de tocar nada. Sin
`--dry-run` escribe `ground-truth-fixtures.json`. Otras banderas:
`--min-per-species=N` (aviso por debajo de esa n, 10 por defecto), `--trials`
(pruebas guardadas del Recetario), `--json`, `--no-catalog`.

Códigos de salida: `0` corpus escrito · `1` ninguna fixture elegible, no se
escribe nada · `2` error de operación.

### 4. Leer el censo

```
Conciliación al corte · censo N = 5
  A     1  Sin pronóstico original utilizable al corte
  B     1  Sin cierre confirmado al corte
  C     1  Cierre con registros contradictorios, incompletos o denominador inválido
  D     1  Cronología o procedencia sin verificar
  E     1  Par prospectivo válido
  Disponibilidad del pronóstico (N−A)/N: 80.0 % · fracción evaluable E/N: 20.0 %
```

N tiene que cuadrar con A+B+C+D+E; si no, el informe lo dice en esa misma línea.
Cada categoría se asigna por la primera regla aplicable y los demás motivos
quedan como etiquetas secundarias, así que un lote de categoría A declara también
si su cierre era válido. Los recuentos se publican por motivo y por versión de
modelo.

Con E vacío el resultado principal es «sin datos», no cero: un cero se leería
como acierto perfecto.

### 5. Correr la compuerta

```sh
npm run perito:regression
```

Compara el error del árbol de trabajo contra una revisión base y falla si
empeora. Solo entonces un cambio a `analyze()`, `scoring.js` o
`perito-scenarios.js` está verificado contra campo; hasta entonces lo único
disponible es `npm run perito:literature`, que son cuatro observaciones de dos
estudios, todas de shiitake y de otros países.

## Lo que este procedimiento no hace

- **No decide qué lote es válido.** Esa decisión vive en
  [`historical-calibration.js`](./HISTORY_ELIGIBILITY.md) para el resultado final
  y en `eb-forecast-record.js` para el pronóstico congelado. La captura solo lee,
  delega y reporta. Una tercera definición de «par prospectivo válido» sería el
  defecto que esos dos módulos existen para evitar.
- **No corrige datos.** Un lote sin peso seco sale listado con su motivo, no
  arreglado.
- **No convierte n baja en evidencia.** Con pocos lotes por especie el error
  medio es ruido: sirve para ver que un cambio rompió algo, no para afirmar que
  el modelo mejoró. Calibrar constantes contra una n así hay que declararlo en el
  PR.
- **No acredita nada por sí mismo.** Que las pruebas de software pasen no
  acredita el cumplimiento del protocolo; eso lo dice el informe fechado.

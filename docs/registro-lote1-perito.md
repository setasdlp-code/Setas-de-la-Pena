# Registro del lote 1 para medir al Perito

Qué anotar para comparar la eficiencia biológica (EB) que pronosticó el Perito con la que produjo el lote. No autoriza a inocular ni cambia parámetros: eso lo gobiernan [`arranque_lote1_checklist.md`](../knowledge_base/06_operations/arranque_lote1_checklist.md) y los documentos que enlaza.

EB = kg frescos cosechados / kg de sustrato seco × 100. El sustrato seco no incluye agua ni semilla.

## Qué hacer y cuándo

| Momento | En Setas OS | Si falta |
|---|---|---|
| Antes de mezclar | Formulador → cargar «Shiitake — Microlote pellets v1 (DOC-0127)» → Producción → **Planificar lote** (30 bolsas, 2 kg, 60 %) | Sin pronóstico guardado, el lote no sirve para medir al Perito. **No se puede añadir después** |
| El mismo día | Bitácora → **Exportar respaldo** y guardar la copia fuera del equipo | No queda una copia anterior a la cosecha |
| Al mezclar | Ficha del lote → «Medición del Perito» → **Registrar pesos de la mezcla**: kg de cada insumo y su humedad | La EB se calcula con la masa planeada (24 kg), no con la real |
| En cada cosecha | **Registrar cosecha**: bolsa, oleada y peso fresco total en gramos, descarte incluido | **No se puede recuperar después** |
| Al terminar | **Finalizar lote**. Si no produjo nada, **Confirmar que no produjo** y anotar el motivo | El lote queda fuera de la medición |

**No usar «Descargar respaldo y reiniciar»** para sacar la copia: ese botón borra los registros.

## Hoja para anotar junto a la báscula

Fecha: ________  Responsable: ________  Báscula: ________

| Insumo | Kg planeados | Kg pesados | Humedad % | ¿Medida o supuesta? |
|---|---:|---:|---:|---|
| Pellets de madera dura | 20,663 | | | |
| Salvado de trigo | 5,401 | | | |
| Cal hidratada, Ca(OH)₂ | 0,238 | | | |

Mezcla sobrante sin embolsar: ________ kg. Descontarla de cada insumo en la misma proporción antes de escribir los pesos en la app.

| Fecha | Bolsa | Oleada | Peso fresco total (g) | Descarte (g) | Observación |
|---|---|---:|---:|---:|---|
| | | | | | |

Los kg planeados salen de [DOC-0162 §1](../knowledge_base/06_operations/ficha_piloto_shiitake_30_bolsas_v1.md), con humedades supuestas de 8 % y 12 %.

## Antes de empezar

- **Falta la báscula** en el inventario registrado. Sin ella no hay masa seca real ni peso de cosecha.
- **Los pellets deben ser los de la receta.** El pronóstico usa la composición estimada de Pellets Weber Hickory. Si se compra otra madera, el pronóstico corresponde a otro insumo: registrarlo antes de planificar.
- **Si cambia la receta, planificar otro lote.** El pronóstico guardado no se actualiza.

## Leer el resultado

Bitácora → **Exportar respaldo**. Después, en `field-os-simulador/setas-os/`:

```sh
npm run perito:lotes -- --bitacora=respaldo.json
```

El informe muestra por lote el pronóstico, la masa seca y su procedencia, la EB, el error y lo que falta. Clasifica cada lote según [`PERITO-VALIDACION.md`](../field-os-simulador/setas-os/PERITO-VALIDACION.md).

Para generar el archivo de validación que usa `perito:regression`:

```sh
npm run corpus -- --bitacora=respaldo.json
```

## Límites

- Un lote no valida el modelo. Son 30 bolsas de una misma mezcla e incubadora, no 30 réplicas independientes.
- El lote saldrá como categoría D (comparación retrospectiva) mientras no exista el registro externo de fechas de [ADR-0013](adr/0013-verificacion-pronosticos.md).
- Un lote descartado se cuenta aparte; no se convierte en una EB de 0 %.

---
title: "Propuesta: ejecutar el lote 1 en cargas escalonadas"
document_id: DOC-0178
category: research
load_priority: selective
status: draft
confidence: medium
last_reviewed: 2026-12-24
related_documents:
  - ../DECISIONS.md
  - ../06_operations/ficha_piloto_shiitake_30_bolsas_v1.md
  - ../06_operations/lote1_shiitake_especificacion_ambiental.md
  - ../06_operations/arranque_lote1_checklist.md
  - ../06_operations/operational_commissioning.md
  - ../05_equipment/autoclaves.md
  - ../03_spawn/grain_spawn.md
---

# Qué se propone

Ejecutar los 30 bloques del lote 1 **en dos o tres cargas separadas por días**, en lugar de esterilizar e inocular los 30 como un solo evento, con un punto de decisión explícito después de la primera carga.

**Lo que no cambia:** la receta (DOC-0127), la dosis de spawn del 10 %, el total de 30 bloques de 2,0 kg, la consigna de aire de 22 °C, la especificación DOC-0122 y todas las compuertas de DOC-0123 y DOC-0128. No toca DEC-019 ni DEC-023. No es un lote más pequeño: es el mismo lote, entrando por partes.

Esta ficha es una propuesta, no una decisión. Cambiar la secuencia de ejecución del lote aprobado requiere autorización del propietario y una entrada en `DECISIONS.md` por la vía de CANON §16.

# Por qué

Tres variables sin caracterizar convergen sobre el mismo paso irreversible:

1. **La cepa** no está identificada, ni su clase térmica (DEC-019).
2. **La receta** no se ha verificado con los insumos reales: humedad y pH siguen sin medir, y el origen de la madera sin confirmar.
3. **El ciclo de autoclave** no está calificado para la carga de bloques de 2,0 kg. `05_equipment/autoclaves.md` es explícito: el fabricante no especifica bolsas por ciclo, las estimaciones antiguas se retiraron por no estar sustentadas, y la capacidad real **requiere medición local**.

Si los 30 bloques pasan por el mismo evento y aparece contaminación generalizada o colonización nula, se pierden los 30 a la vez y **no queda forma de saber cuál de las tres variables falló**. Las tres se habrán movido juntas y una sola vez. Escalonar no elimina ninguna variable, pero convierte la primera carga en el dato que informa a las siguientes.

# El argumento principal: la carga simultánea no existe

La objeción natural es que escalonar introduce un efecto de lote entre cargas. Pero ese efecto **ya es inevitable**: el 1941X tiene 41 qt / 39 L de capacidad nominal y el lote son 30 bloques de 2,2 kg inoculados, así que los 30 no caben en un ciclo. DOC-0162 ya prevé varios `thermal_cycle_id` para el lote. Es decir, la agrupación por ciclos de esterilización existe se escalone o no; lo único que añade escalonar es un desfase de calendario sobre una partición que de todos modos hay que hacer.

Dicho de otro modo: la propuesta no rompe una carga simultánea, porque nunca la hubo. Solo pide que el intervalo entre las cargas que ya existen sea suficiente para leer un resultado antes de comprometer el resto.

Esto además coincide con lo que DEC-034 ya propone: «no se libera una carga simultánea no observada».

# Relación con lo que DEC-033 ya descartó

DEC-033 evaluó «microlote de 4 bolsas primero» y lo rechazó porque «retrasa el ensayo de la incubadora y la caracterización térmica a escala». Esa objeción es correcta y **esta propuesta no la reabre**: no sustituye los 30 bloques por 4.

Los 30 bloques siguen estando, y siguen conviviendo en la incubadora, que es donde se ensaya el comportamiento térmico a escala. Lo único que cambia es que no entran todos el mismo día. La carga térmica completa se alcanza igual, unos días después; y como el calor metabólico crece con la colonización, entrar escalonados hace que el pico de carga térmica llegue de todas formas con los 30 adentro.

La pérdida real frente a la ejecución en bloque es de precisión estadística: los bloques de cargas distintas no son réplicas equivalentes. Pero esa pérdida ya está dada por los ciclos múltiples, y DEC-034 ya señala pseudorreplicación (C-02) como problema del diseño actual.

# Impacto

**Spawn.** No lo compromete. `03_spawn/grain_spawn.md` y `culture_storage.md` dan 3–6 meses de viabilidad refrigerado a 4 °C, muy por encima de una o dos semanas. Condición: sellar y refrigerar la fracción no usada, y sacarla una hora antes de inocular para adaptación térmica, como ya exige el SOP. El spawn llega en una sola entrega, así que guardar parte es una operación nueva que hay que registrar.

**Autoclave.** Es donde más gana. La primera carga mide la capacidad real que el fabricante no especifica y que el repositorio exige medir, y lo hace arriesgando una fracción del lote en vez del lote entero. Los registros de penetración térmica de esa carga son los que G2 pide.

**Incubadora.** Si los 30 bloques no caben sin apilamiento apretado —la cabida sigue sin comprobar y las cotas discrepan entre DOC-0162 y la guía física—, escalonar da margen para descubrirlo con la primera carga adentro.

**Trazabilidad.** El código de lote `SDP-AAMMDD-SHI-Rnn` de Setas OS lleva fecha, así que cargas de días distintos generan códigos distintos de forma natural. Hay que decidir si se registran como sublotes de un mismo lote 1 o como lotes consecutivos, porque de eso depende cómo se calcula la eficiencia biológica del conjunto.

**Costo.** Más viajes del operador o del cuidador, más consumo de propano por ciclos separados en el tiempo, y el calendario del lote se estira una o dos semanas. Ninguno de esos costos es irreversible; perder 66 kg de sustrato sí.

# Qué decidiría cada etapa

| Después de | Se sabe | Decide |
|---|---|---|
| Carga 1, al salir del autoclave | Cuántos bloques caben y si el ciclo penetra | Si el ciclo y la carga sirven para las siguientes |
| Carga 1, a 7–14 días de incubación | Si hay contaminación temprana y si el micelio arrancó | Si se compromete el resto con la misma receta y dosis, o se corrige antes |

Si la carga 1 va bien, el resto entra sin cambios y el lote 1 termina siendo el mismo que aprobó DEC-033, con unos días más de calendario. Si va mal, se pierde una fracción y se conserva la posibilidad de corregir.

# Qué haría innecesaria esta propuesta

Que el ciclo de autoclave quedara calificado con una carga representativa **antes** de preparar el lote, con los registros de G1 y G2 incorporados. Ahí la tercera variable deja de ser incógnita y el argumento pierde la mayor parte de su fuerza. Esa calificación sigue siendo necesaria en cualquier caso; la propuesta solo reconoce que, si se hace con bloques reales del lote, conviene que no sean los 30.

# Decisión que se pide

Autorizar o rechazar la ejecución escalonada. Si se autoriza, hace falta fijar en `DECISIONS.md` el número de cargas, el intervalo mínimo entre ellas, el criterio de la carga 1 que habilita las siguientes, y si se registran como sublotes o como lotes consecutivos.

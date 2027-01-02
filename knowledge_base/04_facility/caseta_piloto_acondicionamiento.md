---
title: Caseta de la Terraza (Bogotá) — Acondicionamiento del Piloto a Escala
document_id: DOC-0220
category: facility
load_priority: selective
last_reviewed: 2027-01-02
confidence: low
status: draft
primary_sources:
  - Declaraciones del propietario, 2027-01-01 y 2027-01-02
  - Informe del propietario «Caseta — Perfil térmico», 2027-01-01 (PDF no incorporado al repositorio)
related_documents:
  - caseta_compacta_build_checklist.md
  - home_rnd_lab.md
  - ../05_equipment/martha.md
  - ../05_equipment/environmental_control.md
  - ../05_equipment/hardware_inventory_august_2026.md
  - ../CURRENT_OPERATIONS.md
  - ../DECISIONS.md
---

# Executive Summary

La caseta de la terraza de Bogotá es una **prueba piloto a escala**. Sirve para ensayar envolvente, ventilación, humidificación y calefacción en pequeño. No es la instalación de producción ni cambia la sede del proyecto, que sigue siendo Tenjo. Sus resultados no se trasladan a Tenjo sin medir allí.

Propuesta de acondicionamiento, **sin instalar ni validar**:

1. Martha Tent y CLOUDLAB 844 ventilan en **paralelo**, nunca en serie.
2. Se calienta el **aire de la caseta**, no el ducto.
3. Cada carpa conserva su propia extracción y humidificación.
4. El calefactor se elige después de medir 5–7 noches.

Este documento no aprueba setpoints, compras ni niveles de FAE.

# Estado declarado

| Elemento | Estado | Fuente |
|---|---|---|
| Ubicación | Terraza, Bogotá | Propietario, 2027-01-02 |
| Carpas | CLOUDLAB 844 a la derecha, Martha Tent a la izquierda | Propietario, 2027-01-01 |
| Aire actual | Entra por abajo y atrás de la Martha, sale por arriba y alimenta el CLOUDLAB 844 (en serie) | Propietario, 2027-01-01 |
| Incubadora | Fuera de la caseta, justo al lado | Propietario, 2027-01-02 |
| Muros | EPS 100 mm | Informe térmico; coincide con DOC-0103 |
| Piso | EPS 15 mm | Informe térmico |
| Techo | EPS 15 mm + Jumbolón 30 mm; montaje final sin confirmar | Informe térmico |
| Huella | 4,24 × 1,86 m o 3,72 × 1,86 m; sin confirmar | Informe térmico |

DOC-0103 dimensionó la caseta para dos CLOUDLAB 844. El piloto aloja hoy un CLOUDLAB 844 y una Martha Tent.

# Ventilación

```text
Exterior → filtro → aire de la caseta (calefactor en zona seca)
                         ├→ Martha Tent   → H4 n.º 1 → antirretorno ┐
                         └→ CLOUDLAB 844  → H4 n.º 2 → antirretorno ┴→ exterior
```

- **Por qué no en serie.** La Martha es cámara de I+D y cuarentena. Su extracción llevaría esporas, CO₂ y humedad al CLOUDLAB 844, y una falla afectaría ambas cámaras. [martha.md](../05_equipment/martha.md) ya prohíbe conectar los dos circuitos.
- **Filtro intermedio.** No resuelve el arreglo en serie: no retiene CO₂, se humedece y añade resistencia. El filtro va en la entrada, donde el aire está seco.
- **Entrada y salida únicas.** Se conservan para la caseta. Cada rama lleva su compuerta antirretorno antes de unirse. La descarga queda lejos de la entrada y sin retorno a la vivienda.
- **Dentro de cada carpa.** Entrada abajo y salida arriba, en el lado opuesto.
- **Caudal.** Medir el caudal efectivo de cada H4 con ductos y filtro. El FAE sigue sin aprobarse para shiitake (`CURRENT_OPERATIONS.md`).
- **Control.** Un controlador por cámara, según DEC-025.

# Humidificación

VIVOSUN H05 en la Martha, en manual y sin usar su lectura de HR (DEC-003). CloudForge T7 en el CLOUDLAB 844. Los ductos de niebla van con pendiente para devolver el condensado.

# Calefacción

## Estimación de carga

**Estimación, no medición.** Supuestos: 45 m³/h continuos de renovación total, 88 % HR adentro, 90 % HR afuera, 74,5 kPa. Incluye evaporar la niebla y no descuenta el calor de los equipos. El extremo bajo usa la huella de 3,72 m con buen sellado (0,2 renovaciones/h por fugas). El alto usa 4,24 m, 35 % por puentes térmicos y 1,5 renovaciones/h. Coeficiente total resultante: 29–51 W/K.

| Exterior | Interior 16 °C | Interior 18 °C |
|---:|---:|---:|
| 10,5 °C | 340–450 W | 470–630 W |
| 7 °C | 540–730 W | 680–910 W |
| 3 °C | 770–1.040 W | 900–1.220 W |

16 y 18 °C son supuestos de cálculo, no setpoints. El mínimo exterior de 3 °C es un supuesto conservador de diseño para Bogotá, sin dato de estación ni medición propia.

## Equipo candidato

- Calefactor cerrado de 1.000–1.200 W, con dos niveles, termostato, protección antivuelco y corte por sobretemperatura.
- 1.200 W a 120 V son 10 A. La ruta eléctrica de DOC-0103 no incluía esta carga: requiere circuito dedicado con protección diferencial, revisado por un electricista.
- Ubicación en zona seca, separado de niebla, plásticos y EPS, que es combustible.
- El termostato y el corte térmico funcionan sin depender del ESP32 ni de la red.

## Resistencia de silicona alrededor del ducto

Descartada como calefacción de la caseta:

- **Potencia.** Los dos cables de 5,2 m del inventario (EQ-0017) suman unos 168 W a 120 V, calculados con los 33 Ω/m del anuncio. Es menos que cualquier fila de la tabla. Están asignados a la incubadora.
- **Transferencia.** El FAE trabaja por pulsos. Sin flujo, el calor se acumula en la pared del ducto en lugar de llegar a la caseta.
- **Riesgo.** Muchos ductos flexibles «de aluminio» son laminados plásticos.

Si se quiere precalentar la entrada, usar un calefactor de ducto en tramo metálico rígido, con bloqueo por flujo, termostato físico, fusible térmico y protección diferencial.

# Datos térmicos disponibles

El informe registra para el sensor A, del 5 de septiembre al 30 de noviembre de 2026, 10,5 °C de mínima, 18,7 °C de media y 31,3 °C de máxima.

**Estos datos no describen la caseta.** El propietario aclaró el 2027-01-02 que A estuvo dentro de la incubadora, fuera de la caseta. No usarlos para dimensionar la calefacción ni para afirmar sobrecalentamiento.

**Incubadora, 29–30 de noviembre.** La sonda B, en el centro, llegó a 45,4 °C y pasó más de 7 horas sobre 40 °C sin regulación. El informe sitúa A fuera de la incubadora esa noche; la aclaración del propietario, dentro. Queda sin resolver. No usar la incubadora con bolsas sin termostato, corte térmico independiente y ventilador verificado.

# Medición previa a la compra

Duración: 5–7 noches, sin calefactor.

1. Comparar A y B juntos durante unas horas y anotar la diferencia.
2. Poner A dentro de la caseta, a la altura de las bolsas y lejos de paredes y niebla.
3. Poner B afuera, a la sombra, ventilado y protegido de la lluvia.
4. Registrar los horarios de H4, humidificadores y apertura de puertas.
5. Ajustar la tabla de carga con la mínima exterior y la diferencia adentro-afuera medidas.

# Orden de implementación

1. Desconectar el ducto entre carpas y dar a cada una su extracción.
2. Medir.
3. Sellar fugas; reforzar piso y techo, las superficies con menor aislamiento.
4. Elegir el calefactor y hacer revisar el circuito.
5. Instalar filtro y compuertas; medir caudal y CO₂ por carpa.

# Pendientes

- Confirmar en sitio H4, T7, H05 y demás equipos presentes en Bogotá.
- Confirmar huella, techo y sellado.
- Definir con qué criterios se considera exitoso el piloto y qué se replicaría en Tenjo.
- Revisar la cláusula de DEC-014 que mantiene las carpas en Tenjo: requiere una decisión del propietario.

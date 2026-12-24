---
title: Contaminación — Identificación y Control
document_id: DOC-0010
category: substrates
load_priority: selective
last_reviewed: 2026-12-23
confidence: high
primary_sources:
  - Stamets 2000
  - Cotter 2014
  - Zied & Pardo-Giménez 2017
  - Rodríguez Valencia & Jaramillo López 2005 (Cenicafé — paper_006)
related_documents:
  - pasteurization.md
  - sterilization.md
  - substrate_library.md
  - ../06_operations/quality_control.md
status: active
---

# Executive Summary
La contaminación es la causa más frecuente de pérdida en producción. Identificar el tipo de contaminante, su origen y el momento en que ocurrió determina si el lote es recuperable y qué falla del proceso corregir.

# Research Consensus

## Trichoderma como Principal Competidor
**Consensus**
Supported by:
- Stamets 2000
- Cotter 2014
- Zied 2017

*Trichoderma* spp. es el competidor más frecuente en cultivo de hongos comestibles en sustratos pasteurizados. Temperaturas de incubación >25°C y sustrato húmedo favorecen su establecimiento.
**Strength of evidence:** Tier 2 (guías técnicas, concordantes); sin tasas de incidencia medidas en esta KB ni datos de Tenjo.
**Conflicting evidence:** No se ha localizado; la búsqueda no ha sido sistemática.

# Core Principles
- Identificar y aislar lotes contaminados inmediatamente — las esporas se dispersan.
- La mayoría de contaminaciones son prevenibles: FC correcta, temperatura controlada, proceso limpio.
- Un lote contaminado = dato para mejorar protocolo; no solo pérdida.
- Nunca abrir bolsas contaminadas dentro de la sala de producción.
- **Shiitake (L. edodes) es poco antagónico:** libera muchos azúcares y produce pocos antibióticos, por lo que si los competidores no se eliminan totalmente, no coloniza. Por eso el proyecto lo procesa con esterilización y asepsia estricta (DEC-013) — más sensible que Pleurotus (Cenicafé; Zadrazil). Hay estudios con sustrato pasteurizado (ver `sterilization.md`), así que no es un requisito universal.

# Technical Details

## Guía de Identificación Visual

| Color / Apariencia | Contaminante Probable | Urgencia |
|---|---|---|
| Verde brillante / verde oscuro | **Trichoderma** spp. — el más frecuente | 🔴 Aislamiento inmediato |
| Verde azulado / turquesa | *Penicillium* spp. | 🔴 Aislamiento inmediato |
| Negro | *Aspergillus* niger u otros mohos negros | 🔴 Aislamiento inmediato |
| Rosado / rojo brillante | *Neurospora* crassa (bread mold) — muy agresivo | 🔴🔴 Aislamiento urgente; esporas resistentes |
| Amarillo brillante / naranja | *Aspergillus* flavus u otras especies | 🔴 Aislamiento |
| Blanco + olor agrio | Bacteria — wet rot | 🟡 Evaluar; puede ser temprano |
| Micelio café/marrón oscuro | *Cobweb mold* (*Dactylium*) o bacteria | 🟡 Monitorear |
| Micelio amarillo limón | Micelio de hongo en estrés (calor, sequedad) | 🟢 No es contaminación — ajustar parámetros |

## Momentos de Contaminación y Sus Causas

| Momento | Causa Más Probable |
|---|---|
| Primeros 3 días post-inoculación | Inoculación no aséptica; spawn contaminado |
| 4–10 días | Pasteurización/esterilización insuficiente |
| >10 días, zona localizada | Daño físico en bolsa (pinchazo, rasgadura) |
| En cámara de fructificación | HR excesiva + FAE insuficiente; esporas en ambiente |
| Solo en algunos bloques del batch | Spawn contaminado o manipulación del bloque afectado |

## Protocolo ante Contaminación Detectada

```
1. NO abrir el bloque/bolsa contaminada.
2. Sacar inmediatamente de la sala de producción.
3. Llevar a bolsa negra cerrada, sellar.
4. Desechar fuera del área de cultivo (enterrar o incinerar).
5. Registrar en bitácora:
   - Especie, sustrato, fecha inoculación
   - Día de detección y tipo de contaminación (color/descripción)
   - Porcentaje del batch afectado
6. Identificar causa probable (ver tabla arriba).
7. Ajustar protocolo para próximo batch.
```

## Trichoderma — Detalle

*Trichoderma* es un hongo saprotrofito que compite directamente con el micelio del hongo de cultivo. Produce enzimas que degradan la pared celular del micelio objetivo.

**Condiciones que favorecen *Trichoderma*:**
- Temperatura incubación >25°C
- Sustrato con exceso de humedad (>70%)
- Pasteurización insuficiente (<70°C o <60 min)
- pH ácido (<5.5)
- Esporas en el ambiente de producción (contaminación cruzada)

**Control:**
- Temperatura incubación 20–24°C (ralentiza *Trichoderma*, dentro de la banda de incubación del micelio de cultivo)
- FC correcta (<70%)
- Pasteurización adecuada (75–82°C, 60+ min)
- Carbonato de calcio (CaCO₃) en sustrato para elevar y amortiguar el pH (el yeso, CaSO₄, es casi neutro y no lo eleva)
- HEPA filter en área de inoculación

## Neurospora crassa — El Más Peligroso

*Neurospora crassa* (pink bread mold) es el contaminante más difícil de controlar porque produce enormes cantidades de conidias que se dispersan con mínima perturbación del aire, y sus ascosporas sobreviven tratamientos térmicos que eliminan otros contaminantes. (Corregido el 2026-11-28: atribuía la resistencia a las conidias; la etapa resistente al calor es la ascospora.)

**Características:**
- Color: naranja/rosa brillante, textura polvorienta
- Velocidad de crecimiento: extremadamente rápida (24–48h puede colonizar todo un bloque)
- Dispersión: las conidias viajan metros con corriente de aire

**Causa específica frecuente (Cenicafé):** *Neurospora* aparece típicamente **después de la esterilización, cuando el sustrato se deja dentro del recipiente/esterilizador un tiempo antes de inocular**. Retirar el sustrato del esterilizador y llevarlo a enfriar en área limpia lo antes posible reduce este riesgo. Una vez establecida en la sala, la reinfección es rápida y no existen medidas de control específicas.

**Protocolo especial:**
1. No abrir ni sacudir el bloque contaminado.
2. Cubrir inmediatamente con bolsa plástica antes de mover.
3. Sacar del área con extremo cuidado.
4. Limpiar toda la sala con alcohol 70% y agua con cloro.
5. Descansar la sala 24–48h antes de reanudar producción.

## Prevención Sistemática

| Punto de Control | Acción Preventiva |
|---|---|
| Selección de spawn | Verificar apariencia y olor — blanco, micelio aireado, olor a champiñón |
| Preparación sustrato | FC correcto; pasteurización/esterilización completa |
| Inoculación | Área limpia; spray alcohol; no manipular sin guantes |
| Incubación | T° 20–24°C; bolsas sin daños físicos |
| Cámara fruiting | HR controlada; FAE correcto; no rociar directamente sobre bloques |
| Limpieza rutinaria | Limpiar pisos y superficies 2×/semana con alcohol/cloro |

## Semáforo de contaminación por lote (propuesta 2026-10, no implementada)

No existe norma pública de contaminación aceptable (búsqueda 2026-10; guía SARE, encuestas de India y Bangladesh con 12–30 %). La propuesta es juicio operativo, confianza media-baja, a separar por etapa (incubación vs fructificación) y proceso (autoclave vs pasteurización):

| Nivel | Umbral por lote | Acción |
|---|---|---|
| Verde | ≤5 % | normal |
| Ámbar | 5–10 % | revisar protocolo (es el umbral documentado aquí) |
| Rojo | >10 % | auditar esterilización/pasteurización |
| Crítico | ≥15–20 % | detener lote y auditar proceso (fila «>20 %» ya en esta ficha) |

Spawn/grano: alerta >3–5 %. La app tiene hoy `contamMax` y `contamAlert` ambos en 10; un 15 como nivel de parada es defendible pero no está implementado.

# Best Practices
- Inspeccionar visualmente todos los bloques cada 48h durante incubación.
- Registrar % de contaminación por batch — si supera 10%, revisar protocolo.
- Mantener HEPA o flujo positivo de aire filtrado en área de inoculación.
- No reutilizar sustrato contaminado como compost sin compostaje adecuado (esporas sobreviven).

# Common Failure Modes
| Fallo | Causa | Solución |
|---|---|---|
| >20% contaminación en batch | Proceso de esterilización/pasteurización incorrecto | Verificar temperatura y tiempo |
| Contaminación solo en bloques individuales | Pinchazo en bolsa o inoculación descuidada | Mejorar asepsia de inoculación |
| Recurrencia después de batch limpio | Esporas en sala de producción | Limpiar profundamente; revisar flujo de aire |
| Neurospora repetida | Esporas no eliminadas en limpieza | Protocolo especial de limpieza |

# Open Questions
- ¿Disponibilidad de filtros HEPA para cámara de flujo laminar en Colombia?
- ¿Es viable UV-C para desinfección suplementaria del área de inoculación?

# References
- Stamets, P. (2000). *Growing Gourmet and Medicinal Mushrooms*. Ten Speed Press. pp. 82–101.
- Cotter, T. (2014). *Organic Mushroom Farming and Mycoremediation*. Chelsea Green.
- Zied, D.C. & Pardo-Giménez, A. (2017). *Edible and Medicinal Mushrooms*. Wiley-Blackwell.
- Rodríguez Valencia, N. & Jaramillo López, C. (2005). *Cultivo de hongos medicinales en residuos agrícolas de la zona cafetera*. Cenicafé/FNC, Chinchiná, Caldas. [paper_006 / paper_006]

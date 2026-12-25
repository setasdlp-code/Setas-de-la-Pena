---
title: Pasteurización de Sustratos
document_id: DOC-0011
category: substrates
load_priority: selective
last_reviewed: 2026-12-25
confidence: high
primary_sources:
  - Stamets 2000
  - Cotter 2014
  - Zied & Pardo-Giménez 2017
related_documents:
  - sterilization.md
  - substrate_library.md
  - supplementation.md
  - contamination.md
status: active
---

# Executive Summary
La pasteurización elimina organismos competidores (Trichoderma, bacterias) sin destruir completamente la microbiota beneficiosa del sustrato. Es suficiente para Pleurotus spp. en paja sin suplementar o con solo yeso. Más simple, económica y accesible que la esterilización.

# Research Consensus

## Temperatura y Duración
**Consensus**
Supported by:
- Stamets 2000
- Cotter 2014
- Field & Forest Products

Pasteurización a 75–82°C por 1–2 horas es suficiente para paja de trigo y sustratos lignocelulósicos sin suplementar para producción de Pleurotus spp.
**Strength of evidence:** Tier 2 (guías técnicas y proveedor); sin estudio primario citado ni validación local.
**Conflicting evidence:** Algunos cultivadores usan 65°C por 4–8h (pasteurización lenta) con buenos resultados pero más riesgo de bacterias termófilas. Gaitán-Hernández et al. 2014 (paper_023, resumen p. 467) pasteurizaron paja a 65 °C durante 1 h para *L. edodes*, por debajo de esta banda: 75–82 °C es una referencia, no un mínimo demostrado.

# Core Principles
- Temperatura objetivo: 75–82°C en el centro de la masa de sustrato (no solo en superficie).
- Tiempo mínimo: 1 hora manteniendo esa temperatura.
- No suplementar con N alto (salvado, soya) si solo se pasteuriza.
- Enfriar a <30°C antes de inocular — obligatorio.

# Technical Details

## Métodos de Pasteurización

### 1. Inmersión en Agua Caliente (Hot Water Bath) — Recomendado para Tenjo
- Llenar olla/tanque con agua. Calentar a 80–82°C.
- Sumergir paja en bolsa de malla o directamente.
- Mantener temperatura 60–90 minutos.
- Drenar y enfriar en superficie limpia.
- **Costo:** Mínimo (olla + fuente de calor).
- **Escala:** Hasta ~15 kg de paja seca por batch.

### 2. Pasteurización con Vapor (Steam Pasteurization)
- Vapor a 100°C sobre sustrato en cámara cerrada.
- Más eficiente que inmersión para grandes volúmenes.
- Temperatura en el centro del sustrato llega a 80°C en 45–60 min.
- **Costo:** Requiere cámara de vapor o adaptación de olla a presión sin presurizar.

### 3. Lime Pasteurization (Cal Hidratada) — Alternativa sin Calor
- Mezclar sustrato con solución de cal hidratada (pH 12) por 12–18h.
- No requiere calor — el pH alto elimina competidores.
- Enjuagar o neutralizar antes de inocular.
- **Costo:** Muy bajo. **Riesgo:** Mayor variabilidad que método térmico.

## Protocolo Estándar — Inmersión Agua Caliente

```
1. Hidratar paja con agua limpia 12–24h (o sumergir directo en paso 3).
2. Calentar agua en olla a 80–82°C.
3. Sumergir paja. Mantener 75–82°C por 60 min.
   - Verificar con termómetro de cocina en el centro.
4. Escurrir sustrato en superficie limpia, desinfectada.
5. Enfriar a temperatura ambiente (<30°C).
   - En Tenjo (~15–18°C) el enfriamiento natural es rápido.
6. Verificar FC: exprimir puñado → pocas gotas = correcto.
7. Inocular inmediatamente. No dejar >24h sin inocular.
```

## Temperatura de Pasteurización — Qué Pasa en Cada Rango

| Temperatura | Efecto |
|---|---|
| <60°C | Insuficiente — organismos termófilos sobreviven |
| 60–70°C | Elimina mayoría de patógenos mesófilos; riesgo bacterias termorresistentes |
| 75–82°C ✅ | Banda de referencia — elimina competidores, preserva microbiota beneficiosa |
| >90°C | Sobrepasteurización — puede destruir microbiota beneficiosa; no necesario |
| 121°C | Esterilización (autoclave) — terreno estéril |

## Preparación del Sustrato (Paja de Trigo)

### Hidratación Previa
- Paja seca contiene ~10–12% humedad.
- Objetivo final: 65–70% FC.
- Agua a agregar ≈ 1,5 L por kg de paja tal como llega (12 % de humedad) para llegar a 65 %; ver la fórmula. (Corregido el 2026-11-28: decía «agua:paja seca ≈ 3:1», que lleva la mezcla a ~75–78 % de humedad, la zona bacteriana según `substrate_library.md`.)

### Fórmula para Calcular Agua a Agregar
```
Agua a agregar (L) = Peso del sustrato tal como llega (kg) × (FC objetivo - Humedad inicial) / (1 - FC objetivo)
```
Para paja con 12% humedad inicial → objetivo 65% FC:
```
Agua = 1 kg × (0.65 - 0.12) / (1 - 0.65) = 1 kg × 0.53/0.35 = 1.51 L por kg de paja tal como llega (12 % de humedad)
```

# Best Practices
- Verificar la temperatura en el centro de la masa, no en superficie o agua.
- Enfriar en área protegida de insectos y polvo — la contaminación post-pasteurización es frecuente.
- Inocular lo antes posible después de enfriar.
- Si no se inocula el mismo día: mantener en bolsa cerrada no más de 24h.

# Common Failure Modes
| Fallo | Causa | Solución |
|---|---|---|
| Trichoderma post-inoculación | Temperatura pasteurización insuficiente (<70°C) | Verificar termómetro; extender tiempo |
| Bacterias (olor agrio) | Inoculación con sustrato aún caliente (>30°C) | Enfriar completamente antes de inocular |
| FC muy alta (sustrato encharcado) | Exceso de agua en hidratación | Escurrir más; verificar test FC antes |
| Contaminación post-pasteurización | Enfriamiento en área no limpia | Enfriar en espacio desinfectado |

# Open Questions
- ¿Disponibilidad de cal hidratada (hidróxido de calcio) de grado agrícola en Tenjo?
- ¿Escala mínima viable para pasteurización por vapor en el recinto?

# References
- Stamets, P. (2000). *Growing Gourmet and Medicinal Mushrooms*. Ten Speed Press. pp. 54–62.
- Cotter, T. (2014). *Organic Mushroom Farming and Mycoremediation*. Chelsea Green. pp. 83–107.
- Zied, D.C. & Pardo-Giménez, A. (2017). *Edible and Medicinal Mushrooms*. Wiley-Blackwell.

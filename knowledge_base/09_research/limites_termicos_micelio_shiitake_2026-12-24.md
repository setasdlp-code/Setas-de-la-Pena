---
title: "Límites térmicos del micelio de *Lentinula edodes* y el techo de 28 °C"
document_id: DOC-0177
category: research
load_priority: selective
status: active
confidence: medium
last_reviewed: 2026-12-25
primary_sources:
  - paper_041
  - paper_042
  - paper_043
related_documents:
  - verificacion_delta_nucleo_aire_2026-12-24.md
  - ../01_species/lentinula_edodes.md
  - ../metadata/species.yaml
  - ../06_operations/lote1_shiitake_especificacion_ambiental.md
  - shiitake_verificacion_web_2026-10-25.md
  - unresolved_questions.md
---

# Pregunta

El techo de núcleo de 28 °C figuraba en `metadata/species.yaml` como `heuristic_unsourced`. La verificación del delta núcleo–aire ([DOC-0176](verificacion_delta_nucleo_aire_2026-12-24.md)) dejó la pregunta en pie: ¿28 °C corresponde a algún límite biológico del micelio de shiitake, o es solo una derivación aritmética de la banda de aire? Una búsqueda web previa (2026-10-25) no había encontrado umbral letal y solo localizó una patente con debilitamiento sobre 35 °C.

# Respuesta

**No es un límite biológico. Está dentro del óptimo in vitro de varias cepas**, lo que confirma la caracterización que la propia KB ya hacía: es un límite de control, no de biología.

| Fuente | Diseño | Resultado de temperatura |
|---|---|---|
| Maki, Teixeira, Paiva & Paccola-Meirelles (2001), *Braz. J. Microbiol.* 32, 170–175 (paper_041; resumen p. 170, resultados en figuras 3 y 4) | 34 cepas, 16/25/28/37 °C, 15 días, cultivo líquido sumergido en caldo de papa (50 mL, pH 6,8) con peso seco como medida. Los pies de las figuras 3 y 4 dicen «in PDA», que contradice los métodos: el agar solo se usó para mantener las cepas | **Óptimo de 25–28 °C.** 37 °C «extremadamente desfavorable», con menor contenido de agua. A 16 °C solo se desarrollaron dos cepas (K2 y Le3), que los autores proponen como candidatas para climas fríos |
| Zăgrean, Neață & Stănciulescu (2017), *Bull. UASVM Cluj-Napoca Hort.* 74(1) (paper_042; resumen, única parte consultada) | 4 cepas en PDA, 18/24/30 °C | **Óptimo de 24–30 °C** en todas; las más rápidas lo fueron a 30 °C (Led-S 3,35 mm/día; LeM-51 3,05 mm/día) |
| Park, Seo & Ka (2018), *Korean J. Mycol.* 46(2), 177–185 (paper_043; resumen en inglés p. 177, única parte legible: el cuerpo está en coreano) | 26 cepas silvestres, PDA a 10/20/30 °C, y fructificación en aserrín | Cinco cepas por encima del promedio a las tres temperaturas; NIFoS 411 fue la que menos creció a 20 °C y la que más a 30 °C. **La temperatura no mostró correlación significativa con la producción ni con el crecimiento micelial** entre cepas |
| Krishnen (2001), tesis UPM | 7 cepas | Óptimo a 25 °C en seis de las siete |
| Patente de la cepa GNA01 (US 9565829) | Una cepa, MCM agar, 14 días | Crecimiento entre 5 y 29 °C, con óptimo de 17–23 °C |

# Lectura

Lo que domina no es un umbral sino **la cepa**. Los óptimos publicados van de 17–23 °C a 24–30 °C según el material, un rango casi tan ancho como toda la banda cultivable, y un estudio con 26 cepas no encontró siquiera correlación significativa entre temperatura y crecimiento. El único consenso firme es el extremo alto: 37 °C es claramente desfavorable.

De eso se siguen tres cosas para el proyecto:

1. **El techo de 28 °C no es un umbral de muerte térmica.** Cae dentro del óptimo de Maki (25–28 °C) y por debajo del de Zăgrean (24–30 °C). Su procedencia correcta no es «heurística sin fuente» sino «límite de control dentro del óptimo in vitro»: lo que señala al cruzarse no es daño biológico inmediato sino que el núcleo salió de lo que la banda de aire puede explicar.
2. **Esto no autoriza a subir la consigna de aire.** Las mediciones son de extensión en agar o biomasa en caldo, no de salud de un bloque de 2,0 kg. Un núcleo a 28–30 °C dentro de un bloque no equivale a una placa a 28–30 °C: cambian el oxígeno disponible, la acumulación de calor y la ventaja competitiva de los contaminantes. El máximo de incubación de 26,7 °C de aire que da Cornell ([DOC-0176](verificacion_delta_nucleo_aire_2026-12-24.md)) se refiere al sistema bolsa-sala, no al hongo aislado. La cautela operativa vigente no cambia.
3. **Con cepa no identificada, el proyecto no puede saber dónde cae la suya** en ese rango de 17 a 30 °C. DEC-019 aceptó ese riesgo solo para el lote 1, y esta dispersión es un argumento tanto para mantener el techo conservador como para caracterizar la cepa (SH02).

# Hallazgo colateral: anclaje de rendimiento por bloque

Park et al. 2018 cultivaron en aserrín y reportan en su resumen, para 24 de 26 cepas silvestres que fructificaron, **3 a 446 g por 2 kg de medio**, con las tres mejores en 446, 435 y 421 g. El registro no especifica si esos 2 kg son base húmeda o seca.

Nuestros bloques del lote 1 son de 2,0 kg, así que la comparación de masa es directa. Los **800 g por bloque** que Setas OS fija en `KPI.yieldPerBlock` (SH20) **equivalen a casi el doble de la mejor de esas 26 cepas** sobre la misma masa de medio. Es un anclaje, no una refutación: son cepas silvestres sin mejorar, el reparto por oleadas no se detalla y la base de masa es ambigua. Pero refuerza que los 800 g no son una expectativa neutra y que SH20 se cierra midiendo.

# Confianza

Media-alta para la afirmación de que 28 °C no es un límite biológico: cuatro fuentes independientes coinciden en que el óptimo in vitro alcanza o supera esa cifra. Baja para cualquier traslado a la salud del bloque, porque ninguna de estas fuentes mide eso.

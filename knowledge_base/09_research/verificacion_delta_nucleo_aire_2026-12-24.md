---
title: "Verificación del delta núcleo–aire en incubación de shiitake"
document_id: DOC-0176
category: research
load_priority: selective
status: active
confidence: medium
last_reviewed: 2026-12-25
primary_sources:
  - paper_026
  - paper_040
related_documents:
  - ../04_facility/incubation.md
  - ../01_species/lentinula_edodes.md
  - ../01_species/pleurotus_ostreatus.md
  - ../06_operations/lote1_shiitake_especificacion_ambiental.md
  - ../metadata/species.yaml
  - intake/app_kb_parameter_discrepancies_2026-09-28.md
  - unresolved_questions.md
---

# Pregunta

Cuánto sube el núcleo del bloque por encima del aire durante la colonización, y de dónde sale la cifra de 4–8 °C que la KB venía usando. Importa ahora porque de ese delta se deriva el techo de núcleo de 28 °C, y de ese techo sale el límite de aire del lote 1 que está por arrancar.

# Posición previa del proyecto

La KB usaba 4–8 °C atribuido a Shi et al. 2026 (paper_026), con desfase de 2–4 h. Varios documentos ya advertían que la cifra no se había localizado en el artículo y pedían tratarla como hipótesis; en cambio `intake/app_kb_parameter_discrepancies_2026-09-28.md` afirmaba lo contrario desde su revisión del 2026-10-03: que el delta **sí** estaba cuantificado y revisado por pares en paper_026. Las dos posiciones no podían ser ciertas a la vez.

# Qué dice realmente paper_026

Shi, M., Sun, X., Ma, X., Li, X., Cao, J., Qi, W., & Wang, H. (2026). *Physics-Guided Machine Learning for Predicting the Internal Temperature of Mushroom Bags*. Agriculture 16(13), 1454. Revisado el texto completo en dos tramos el 2026-12-24.

**No contiene la cifra.** El artículo deja el calor metabólico **fuera** de su modelo físico y trata la respiración micelial como una fuente de calor menor y de variación lenta; su discusión dice que ese calor se desprecia y que podría importar con alta densidad o calor, pero no da magnitud y propone el CO₂ como posible proxy a futuro. No reporta ninguna diferencia numérica entre núcleo y ambiente, ni rangos medidos de temperatura interna por conjunto de datos. Los valores de 20–30 °C y el escalón de ~40 °C que aparecen en la figura 9d son la curva ALE de una variable del modelo, no datos observados. Sus especies son *Ganoderma lucidum*, *Pleurotus ostreatus* y *Auricularia heimuer*; shiitake no está.

Conclusión: la atribución era incorrecta. Las advertencias de `incubation.md`, `lentinula_edodes.md` y la ficha del lote 1 estaban en lo cierto; la afirmación del 2026-10-03 en la ficha de divergencias queda anulada. Lo que paper_026 sí respalda es el fenómeno cualitativo —inercia térmica, desfase y memoria térmica del bloque— y la utilidad de las medias móviles ponderadas, no la magnitud.

# Evidencia localizada para la magnitud

| Fuente | Qué dice | Tier | Aplicabilidad a nuestros bloques |
|---|---|---|---|
| Cornell Small Farms Program / Cornell Cooperative Extension, *Methods of Commercial Mushroom Cultivation in the Northeastern United States*, §2 | En bolsas de aserrín suplementado de 5 o 10 libras, el interior puede estar **10–15 °F (5,6–8,3 °C)** más caliente que el exterior. Da el ejemplo de 80 °F fuera con 95 °F en el núcleo. Fija el máximo de incubación en **80 °F (26,7 °C)** y el ideal en **70 °F (21,1 °C)**, como condiciones de sala | 2 (extensión universitaria) | **La mejor emparejada.** Especie, formato y suplementación coinciden. Nuestros bloques son de 2,0 kg (4,4 lb), por debajo de su bolsa más pequeña, así que cabe esperar la parte baja del rango o menos |
| J'Conn Mushroom (fabricante de equipo, guía de manejo) | El interior de la bolsa suele estar **3–5 °C** sobre el ambiente, medido después de perforar para aireación; por encima de 30 °C sostenidos con falta de oxígeno el micelio se debilita y puede morir | 3 (guía comercial) | Formato industrial; la perforación aumenta el metabolismo y no corresponde a nuestra bolsa con filtro sellada |
| Zhang, X., Zeng, X., Wei, Y., Zheng, W., & Wang, M. (2024), Agriculture 14(10), 1841 (paper_040) | Estudio de laboratorio con termometría acústica en bloques de shiitake de etapa de germinación. En §2.4.1 los autores **afirman como observación empírica** que la temperatura del bloque no suele superar la del aire en más de 2 °C, y lo imponen al modelo como penalización en las ecuaciones (9) y (10). **No es un resultado que midan y publiquen: es un supuesto que construyen dentro del modelo**, así que como evidencia contraria pesa menos de lo que parecía. Instantáneas de prueba: bloque 22,4 °C con aire 23,4 °C, y bloque 22,4 °C con aire 22,2 °C | 1 (revisado por pares) | **Evidencia contraria a la magnitud alta.** Pero es laboratorio con aire forzado entre 18 y 42 °C, no una sala de colonización; bloques de 10,5 cm de diámetro y 20 cm de alto, menores que los nuestros; y etapa de germinación, no pico de colonización |
| Proveedores minoristas (Silver Lake Mushrooms y similares) | 1 °C en bolsa suelta y hasta 3 °C en bloque compacto de 5 lb en el pico | 3 (blog comercial) | Coinciden en la dirección y en que la densidad manda; sin método |

# Lectura

Las fuentes **coinciden en la dirección** (el núcleo corre más caliente que el aire) y **discrepan en la magnitud** por un factor de cuatro: de ≤2 °C a 8,3 °C. La discrepancia no parece contradicción sino dependencia de masa, densidad, aireación y etapa, que es justo lo que las fuentes de mayor magnitud tienen en común (bolsas grandes, suplementadas, en pico de colonización) frente a la menor (bloque pequeño, laboratorio, germinación).

El rango de 4–8 °C que la KB usaba queda, por casualidad, dentro de lo que respalda Cornell para bolsas de 5–10 lb. Deja de ser una cifra sin fuente, pero **no se promueve a parámetro validado**: nuestros bloques de 2,0 kg son más pequeños que los de la única fuente que sostiene esa magnitud, y nadie lo ha medido en Tenjo. Sigue siendo el supuesto de diseño que SH06 debe cerrar con medición.

# Tensión que esto deja a la vista

Cornell fija el máximo de incubación en **26,7 °C de aire** para shiitake. El lote 1 lleva `aire_max_c` provisional en **28,0 °C**, heredado del techo de núcleo, es decir **por encima del máximo de aire de la única fuente de extensión localizada**. Dos consecuencias que no se resuelven aquí:

1. El límite de aire del lote 1 (28 °C) puede ser menos conservador de lo que parecía, porque mezcla un techo pensado para el núcleo con una consigna de aire.
2. `metadata/species.yaml` da `incubation_temp_optimal_c: 25` para el aire. Con el delta de Cornell, un aire a 25 °C pondría el núcleo en 30,6–33,3 °C, muy por encima de su propio techo de 28 °C y dentro de la zona que la guía comercial describe como dañina. Con los 22 °C del lote 1 el núcleo quedaría en 27,6–30,3 °C, igualmente al borde.

**Enrutamiento:** ninguna de las dos se corrige en esta ficha. Son cambios de consigna y de parámetro canónico, y necesitan autorización del propietario por la vía normal. Lo que corresponde aquí es dejarlas visibles antes de inocular, no decidirlas. El dato que las cierra es la medición de núcleo de un bloque testigo del lote 1, que es lo que SH06 pide y DEC-023 aplazó.

# Confianza

Media. La verificación de que paper_026 no contiene la cifra es de confianza alta: se leyó el texto completo. La magnitud real para bloques de 2,0 kg en Tenjo es de confianza baja, porque ninguna fuente localizada corresponde a esa masa y no hay medición local.

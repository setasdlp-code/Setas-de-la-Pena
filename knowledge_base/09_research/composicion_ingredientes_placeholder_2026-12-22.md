---
title: "Composición de los trece ingredientes con valores de plantilla — propuesta con fuente por material (2026-12-22)"
document_id: DOC-0176
category: research
load_priority: on_request
last_reviewed: 2026-12-22
confidence: medium
primary_sources:
  - Vieira Junior et al. 2025, AgriEngineering 7, 342 (doi:10.3390/agriengineering7100342), Tabla 2
  - Feedipedia/FAO, fichas 12233, 19916, 266, 11813 y 15454
  - Clemson Extension, equine manure and stall management
related_documents:
  - auditoria_vacios_parametros_perito_2026-12-22.md
  - unresolved_questions.md
  - ../../docs/research/auditoria_kb_app_bases_2_2026-12-05.md
  - ../../field-os-simulador/setas-os/substrate-catalog.js
status: active
---

# Propósito

DOC-0175 (H5) dejó asentado que trece ingredientes del catálogo comparten composición en cinco
tripletas idénticas de C:N/%N/%C entre materiales sin relación botánica. Este documento busca
una fuente por material y propone qué hacer con cada uno. **No cambia ningún valor:** cada
sustitución es un cambio de parámetro de operación y necesita autorización explícita, por lo
que la última sección es una hoja de aprobación.

La auditoría del 2026-12-05 (`docs/research/auditoria_kb_app_bases_2_2026-12-05.md`) cubrió
cuatro de estos trece y declaró, con honestidad, que no abrió el texto completo de ninguna
fuente. Aquí sí se abrieron las fichas y el artículo que se citan como medidos.

# Método y límites

- **Conversión:** %N = proteína bruta ÷ 6,25, base seca, el factor convencional de las fichas
  de alimentación animal. Cuando la fuente da C y N elementales, se usan tal cual.
- **Jerarquía:** se prefirió una medición elemental publicada (Tier 1) a una ficha de
  composición agregada (Tier 2) y esta a una guía de extensión (Tier 3).
- **Lo que no se pudo abrir:** el estudio de pirólisis de cascarilla de quinua (UVaDOC
  10324/65434) devolvió 503 en dos intentos, y el de cáscara de aguacate (UVaDOC 10324/65436)
  está tras un bloqueo anti-bot. No se sustituyeron por otro material: quedan sin fuente.
- **Lo que no existe:** no se halló análisis elemental publicado de tallo de rosa crudo, de
  residuo de clavel crudo ni de pulpa/mucílago de cacao. Para clavel solo hay C/N de **compost**
  (11,4 en una tesis de la Universidad Nacional), que no es el material crudo.
- Ninguna de estas cifras es una medición de Tenjo. Todas son de otros países, cultivares y
  estados fenológicos.

# Resultado por material

Leyenda: **CONFIRMA** = la cifra de la aplicación cae dentro de lo publicado · **CORRIGE** =
lo publicado la contradice · **SIN FUENTE** = no se halló dato del material.

| Ingrediente | App (C:N / %N / %C) | Publicado | Fuente y localizador | Tier | Veredicto |
|---|---|---|---|---|---|
| kikuyo | 25 / 1,8 / 45 | PB 11,3 % MS (3,8–18,8; n=11) → **N 1,81 %** (0,61–3,01) | Feedipedia «Kikuyu (*Pennisetum clandestinum*), hay», ficha 12233, tabla Main analysis | 2 | **CONFIRMA** el %N para heno maduro; el %C 45 sigue sin fuente |
| paja_soya | 25 / 1,8 / 45 | PB 6,9 % MS (3,5–12,6; n=13) → **N 1,10 %** (0,56–2,02) | Feedipedia «Soybean straw», ficha 19916 | 2 | **CORRIGE**: N 1,8 está en el decil alto; con C 45 el C:N sale ≈ 41, no 25 |
| rastrojo_frijol | 25 / 1,8 / 45 | PB 7,1 % MS (4,8–10,7; n=13) → **N 1,14 %** (0,77–1,71). Tallos ≈ 8 % PB, hojas ≈ 20 % | Feedipedia «Common bean straw (haulms)», ficha 266 | 2 | **CORRIGE**: igual que la paja de soya; C:N ≈ 39. La fracción tallo/hoja manda |
| estiercol_equino | 25 / 1,8 / 45 | N 2,3–3,2 % base seca (excreta sin cama). C:N publicado 15 (Maryland), 20 (UF/IFAS), 30 (MSU); con cama de paja pelletizada < 15 | Clemson Extension, *Equine manure and stall management*; fichas de extensión citadas | 3 | **CORRIGE y no admite valor único**: el C:N depende de la proporción de cama. El %C 45 es alto para estiércol |
| cascara_platano | 30 / 1,5 / 45 | C ≈ 40 %, N 1,38 % → C:N ≈ 29. Otras fuentes dan C:N 21–76 según corriente de residuo | Revisión en PMC10681972 (análisis próximo, base seca) | 2 | **CONFIRMA** el C:N; el %C 45 es ≈ 5 puntos alto frente al 40 medido |
| cascarilla_quinua | 30 / 1,5 / 45 | — | Fuente no accesible (503) | — | **SIN FUENTE**: cifra copiada de la cáscara de plátano |
| hoja_platano | 35 / 1,3 / 46 | PB 14,6 % MS (9,9–17,9; n=3) → **N 2,34 %**; MS 94,3 % | Feedipedia «Banana leaves, dehydrated», ficha 11813, tabla Main analysis | 2 | **CORRIGE**: el %N de la aplicación es ≈ 45 % bajo; con C 46 el C:N real sale ≈ 20, no 35 |
| cascara_cacao | 35 / 1,3 / 46 | PB 7,7 % MS (5,9–11,1) → **N 1,23 %** | Feedipedia «Cocoa pod husks», ficha 15454 | 2 | **CONFIRMA**: el único de la tripleta que la literatura respalda (46/1,3 = 35,4, coherente) |
| cascara_aguacate | 45 / 1,0 / 45 | — | Fuente no accesible (bloqueo anti-bot) | — | **SIN FUENTE** |
| tallo_rosa | 45 / 1,0 / 45 | — | No se halló análisis elemental de tallo crudo | — | **SIN FUENTE** |
| residuo_clavel | 45 / 1,0 / 45 | Solo C/N de compost: 11,4 (clavel), 11,7 (mezcla) | Tesis UNAL sobre compostaje de residuos de floricultura | 3 | **SIN FUENTE** para el material crudo; el compost no sirve de sustituto |
| pulpa_cacao | 18 / 2,5 / 45 | No se halló C ni N de pulpa/mucílago. Lo publicado describe azúcares y pectina | Búsqueda sin resultado utilizable | — | **SIN FUENTE** |
| sms | 18 / 2,5 / 45 | **N 0,50–0,69 %, C 45,7 %, C/N 66,6–90,7** (sustrato agotado de *P. ostreatus*, base de aserrín de eucalipto + salvado) | Vieira Junior et al. 2025, *AgriEngineering* 7, 342, **Tabla 2, p. 6**; doi:10.3390/agriengineering7100342 | **1 (medido)** | **CORRIGE, y es el error mayor**: el %N es 3,6–5 veces alto y el C:N 3,7–5 veces bajo |

# El caso del sustrato agotado

Es el único con medición elemental directa y el que más lejos está. La aplicación le asigna
N 2,5 % y C:N 18, lo clasifica como `suplemento_medio` y le pone costo $0. Con esos tres datos
juntos, el sustrato agotado es, para el motor, un aporte de nitrógeno gratuito. La medición
publicada dice lo contrario: es un residuo pobre en nitrógeno y rico en carbono, con C:N entre
67 y 91 — es decir, una base de carbono, no un suplemento.

El valor 2,5 % de N tampoco es verosímil por construcción: sale de la misma tripleta que la
pulpa de cacao, y un sustrato del que ya se cosecharon setas tiene **menos** nitrógeno que el
sustrato fresco del que salió, no más.

# Impacto si se adoptaran los valores propuestos

Simulado en memoria sobre el catálogo actual, sin escribir nada:

- **Recetas de referencia.** Solo `hojarasca` (orellana gris) se mueve: EB 102,4 → 115,5, C:N
  30,0 → 31,5, por el 10 % de rastrojo de fríjol que lleva. `kk1c` no cambia (el kikuyo queda
  confirmado) y `platano` apenas se mueve. Ninguna otra receta de referencia usa estos trece.
- **Recomendador heredado.** `recipe-recommender.js` propone hoy, para las tres orellanas,
  `paja_trigo 70 % + pulpa_cacao 15–20 % + cascarilla_arroz`: el suplemento de nitrógeno que
  elige es precisamente el ingrediente cuyo 2,5 % de N **no tiene fuente**. La recomendación
  descansa sobre una cifra de plantilla.
- **Costo.** Cambiar el %N no cambia el costo por kg, pero sí la ruta que el motor considera
  barata: el sustrato agotado a $0 con N 2,5 % es atractivo por partida doble.

# Hoja de aprobación

Cada fila necesita autorización por separado.

**Estado: las nueve filas fueron autorizadas y aplicadas.** Las ocho primeras el 2026-12-22 y
la novena el 2026-12-23; esta última salió de aplicar la quinta (ver abajo). En el catálogo, `sms` pasa a
N 0,60 %, C 45,7 %, C:N 76, `role: base_carbono` y `compositionStatus: 'measured_literature'`,
con la referencia de Vieira Junior et al. 2025 en `provenance` y la etiqueta «Valor sin
diferenciar» retirada. Se adoptó el punto medio del rango publicado (N 0,50–0,69).

Efectos observados al aplicar la fila 1: ninguna receta de referencia usa el sustrato agotado,
así que `perito:drift` no registra deriva y el benchmark de literatura no se mueve. Cuatro
pruebas usaban `sms` como ejemplo de `suplemento_medio` y pasaron a `bagazo_lulo`, que sí lo es.

En la fila 2, `hoja_platano` pasa a N 2,34 %, C:N 19,7, humedad 5,7 % (materia seca 94,3 % de
la ficha) y `role: suplemento_medio`. Sobre la decisión de role: su %N supera al de cualquier
otro suplemento medio del catálogo (el máximo era 2,0 en el bagazo de lulo) y entraría en el
tramo bajo de `suplemento_n`, pero la misma ficha da fibra bruta 27,9 % MS y FND 55,7 %, de
modo que es un residuo fibroso y no un concentrado. Clasificarlo como `suplemento_n` supondría
que ese nitrógeno está tan disponible como el del salvado, lo que ninguna fuente respalda; como
`suplemento_medio` cuenta al 60 %, que ya es más estricto que el 0 % de una base de carbono.
El %C 46 no está en la ficha y sigue sin fuente: el C:N depende de él, y así queda declarado
en `provenance` con confianza baja.

Efecto medido de la fila 2: tampoco hay receta de referencia que use hoja de plátano, así que
`perito:drift` sigue sin deriva. El cambio se nota en recetas nuevas. Con paja de trigo y hoja
de plátano al 40 %, antes: C:N 54,9, N 0,83 %, suplementación efectiva 0 %, EB 95,4. Ahora:
C:N 36,3, N 1,25 %, suplementación efectiva 24 % y EB 120,2 — y como el 24 % supera el tope
del 20 % de la orellana gris, el diagnóstico pasa a exigir autoclave, cosa que antes no hacía.
Esa es la consecuencia práctica: una hoja con 2,34 % de N aporta riesgo de contaminación que el
modelo antes no contaba.

Las filas 3 y 4 se aplicaron juntas, por ser el mismo tipo de fuente y la misma dirección:
`paja_soya` pasa a N 1,10 % y C:N 40,9 (ficha 19916, n=13) y `rastrojo_frijol` a N 1,14 % y
C:N 39,5 (ficha 266, n=13). Ambas conservan el role `suplemento_medio`: con esos valores quedan
junto al capacho de uchuva (N 1,1, C:N 40), que ya estaba en esa clase. El %C 45 de las dos no
está en ninguna ficha y sigue sin fuente, así que el C:N depende de él y su `claim` queda con
confianza baja.

En el rastrojo de fríjol la ficha advierte que la fracción manda: tallos ≈ 8 % de proteína
bruta, vainas ≈ 4 %, hojas ≈ 20 %. Un rastrojo con mucha hoja puede acercarse al 1,8 % anterior
y uno de puro tallo queda por debajo de 1,14; el valor adoptado es la media del rastrojo entero,
y así queda dicho en la nota del catálogo.

Efecto medido: `hojarasca` (orellana gris, 10 % de rastrojo) sube de EB 102,40 a 109,27, C:N 30
a 31,5 y score 84 a 86, sin cambiar de estado. Es la única de las 27 recetas de referencia con
deriva. Cuatro pruebas de alternativas usaban `paja_soya` al 28 % para reproducir un suplemento
en su tope con el C:N todavía alto; con N 1,10 la mezcla sube a C:N 67 y el optimizador ya no
llega a ese caso, así que pasaron a `pulpa_cafe` al mismo 28 %, el mismo ingrediente que había
elegido la prueba de navegador equivalente en otra rama.

Las filas 5 a 8 se aplicaron juntas el 2026-12-22.

**Fila 5.** `cascara_platano` pasa a C 40 % (PMC10681972). El C:N 30 y el N 1,5 % se conservan,
porque la fila autorizada no los incluía, y eso deja una incoherencia conocida: con C 40 y
N 1,5 el cociente da 26,7, no 30, y la misma fuente publica N 1,38, que con C 40 daría C:N 29.
Quedó como **fila 9, autorizada y aplicada el 2026-12-23**: el N pasa a 1,38 % y el C:N a 29,
con lo que 40/1,38 = 29,0 y los tres campos salen de la misma fuente.

Las dos filas casi se cancelan en la única receta de referencia que usa el ingrediente. Con la
fila 5 sola, `platano` (orellana rosada, 20 % de cáscara) bajaba de EB 38,71 a 37,62, C:N 31,3
a 30,6 y score 66 a 65; con la 9 vuelve a EB 38,71 y score 66, con C:N 31,1. Menos carbono y
menos nitrógeno se compensan, así que el efecto neto de las dos es un C:N 0,2 puntos más bajo y
una composición que ya no se contradice. Con la fila 9, la cáscara de plátano es el segundo
insumo del catálogo —tras el sustrato agotado— cuya composición entera lee «medida»: los tres
campos vienen de la misma tabla.

**Fila 6.** `estiercol_equino` conserva sus cifras y queda declarado sin valor único: el C:N
depende de cuánta cama lleve, y las guías de extensión publicadas no concuerdan (15:1 Maryland,
20:1 UF/IFAS, 30:1 Michigan State). Clemson da N total 2,3–3,2 % en base seca para excreta sin
cama, por encima del 1,8 % del catálogo. No se adoptó cifra nueva porque ninguna describe el
montón de Tenjo con su cama. Se excluye de la formulación automática.

**Fila 7.** `kikuyo` y `cascara_cacao` conservan sus valores y ganan su fuente: fichas 12233
(heno de kikuyo, PB 11,3 % MS, n=11 → N 1,81) y 15454 (cáscara de cacao, PB 7,7 % MS → N 1,23,
que con C 46 da el C:N 35,4 declarado). Compartir tripleta no los hacía erróneos, solo no
verificados. La nota del kikuyo deja dicho lo que el rango ancho esconde: el kikuyo joven casi
triplica en nitrógeno al maduro, así que el 1,8 % vale para corte tardío, no para corte
temprano.

**Fila 8.** Los cinco sin fuente publicada —`cascarilla_quinua`, `cascara_aguacate`,
`tallo_rosa`, `residuo_clavel` y `pulpa_cacao`— llevan ahora `excludeFromAutoFormulation`, y
con ellos el estiércol equino de la fila 6. El motor no los propone: ni `generateOptimizer`
(sus dos filtros de candidatos) ni `recipe-recommender.js`. Siguen disponibles para ponerlos a
mano; lo que ya no puede pasar es que el motor los elija por una cifra que nadie midió. Efecto
comprobado: el recomendador, que para las tres orellanas proponía paja de trigo 70 % + **pulpa
de cacao** 15–20 %, ahora propone borra de café en su lugar.

Al aplicar estas filas salió a la luz un defecto de orden en `compositionProvenance`
(`perito-advisor.js`): miraba solo el primer `claim` que tocara C, N o C:N, de modo que un
insumo con el %N derivado de una ficha y el C:N todavía estimado podía leerse como «medida»
según cómo estuvieran escritos los claims. Ahora basta un claim estimado para que toda la
composición cuente como estimada. Con eso, el único insumo del catálogo que lee «medida» es el
sustrato agotado, cuyo carbono viene de la misma tabla que su nitrógeno; en los demás el C:N
sigue dependiendo de un %C sin fuente.

| # | Cambio propuesto | Justificación | Riesgo si se aplica | Riesgo si no |
|---|---|---|---|---|
| 1 ✅ | `sms`: N 2,5 → **0,60 %**, C 45 → **45,7 %**, C:N 18 → **76**; y `role` de `suplemento_medio` a `base_carbono` | Única medición elemental del grupo (Tier 1, Tabla 2) | **Aplicada el 2026-12-22.** Ninguna receta de referencia lo usa; sin deriva | — |
| 2 ✅ | `hoja_platano`: N 1,3 → **2,34 %**, C:N 35 → **19,7**, humedad 12 → **5,7 %** y `role` a `suplemento_medio` | Ficha 11813, n=3 | **Aplicada el 2026-12-22.** Sin deriva en recetas de referencia; en recetas nuevas activa la compuerta de autoclave | — |
| 3 ✅ | `paja_soya`: N 1,8 → **1,10 %**, C:N 25 → **40,9** | Ficha 19916, n=13 | **Aplicada el 2026-12-22.** Sin deriva en recetas de referencia | — |
| 4 ✅ | `rastrojo_frijol`: N 1,8 → **1,14 %**, C:N 25 → **39,5** | Ficha 266, n=13 | **Aplicada el 2026-12-22.** `hojarasca` sube de EB 102,4 a 109,3 | — |
| 5 ✅ | `cascara_platano`: C 45 → **40 %** (N y C:N quedan) | PMC10681972 | **Aplicada el 2026-12-22.** `platano` baja de EB 38,7 a 37,6; deja el C:N declarado sin corresponder al cociente → fila 9 | — |
| 6 ✅ | `estiercol_equino`: declarar que el valor depende de la cama y marcarlo no verificado, sin cifra nueva | Las fuentes publicadas van de 15 a 30 de C:N | **Aplicada el 2026-12-22.** Excluido también de la formulación automática | — |
| 7 ✅ | `kikuyo` y `cascara_cacao`: conservar el valor y **registrar su fuente** en `provenance` | Fichas 12233 y 15454 los respaldan | **Aplicada el 2026-12-22.** Sin cambio de cifras | — |
| 8 ✅ | `cascarilla_quinua`, `cascara_aguacate`, `tallo_rosa`, `residuo_clavel`, `pulpa_cacao`: marcar la composición como no verificada y excluirlos de la optimización automática hasta medirlos | No se halló fuente | **Aplicada el 2026-12-22.** El recomendador pasa de pulpa de cacao a borra de café | — |
| 9 ✅ | `cascara_platano`: N 1,5 → **1,38 %** y C:N 30 → **29**, para que el C:N declarado corresponda al C 40 ya adoptado | PMC10681972, la misma fuente de la fila 5 | **Aplicada el 2026-12-23.** Devuelve `platano` a EB 38,71 y score 66; cancela casi toda la deriva de la fila 5 | — |

# Lo que de verdad resolvería esto

Un análisis elemental CHN (o Dumas) en base seca de los cinco a diez insumos que la finca use
de verdad, ya propuesto en `../../docs/research/ingredientes_cn_verificacion_2026-10-09.md` §5.
Cuesta menos que una tanda de bolsas perdidas y cierra de una vez las cinco tripletas. Las
cifras de arriba son de otros países y cultivares: sirven para dejar de usar una plantilla, no
para afirmar qué tiene el material de Tenjo.

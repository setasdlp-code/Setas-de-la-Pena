'use strict';

// Referencias bibliográficas de formulaciones: se muestran en el Recetario,
// pero no ingresan a setas_v6, al análisis del Formulador ni a Producción.
// Se conserva la proporción publicada; toda normalización por cantidades o redondeo
// queda explicada en formulaBasis. Estas fichas no sustituyen pruebas locales.
(function (root) {
  const RECIPES = Object.freeze([
    Object.freeze({
      id: 'lit-shiitake-acacia-tusa-arroz-2026',
      speciesKey: 'shiitake',
      species: 'Shiitake · Lentinula edodes',
      title: 'Aserrín de acacia, tusa y salvado de arroz',
      publicationDate: '2026-03-24',
      phase: 'Incubación de micelio; no evaluó fructificación',
      evidenceLevel: 'Estudio primario revisado por pares; un aislado silvestre; mide colonización, no rendimiento ni fructificación.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Aserrín de acacia', pct: 69 }),
        Object.freeze({ name: 'Tusa de maíz', pct: 15 }),
        Object.freeze({ name: 'Salvado de arroz', pct: 15 }),
        Object.freeze({ name: 'Carbonato de calcio (CaCO₃)', pct: 1 }),
      ]),
      formulaBasis: 'Porcentajes de formulación tal como aparecen en el artículo; la base de humedad no se transfiere al formulador.',
      method: 'Una cepa aislada de la naturaleza; bolsas de sustrato. Comparación de formulaciones y temperatura durante incubación.',
      testedConditions: 'Incubación: se reportó mayor colonización entre 25–27 °C que a 20–22 °C. Cerca del extremo alto apareció exceso de humedad en los bordes de las bolsas.',
      observedResult: 'La formulación con 15% de tusa y 15% de salvado alcanzó 94,7% de cobertura al día 20. La formulación con 20% de tusa alcanzó 82%. Solo se midió colonización: no rendimiento de fructificación.',
      limitation: 'Una cepa, aserrín de acacia y condiciones de laboratorio en Vietnam. El artículo no valida esta mezcla con pellets Weber Hickory, aserrín local ni el spawn de Setas de la Peña.',
      nextStep: 'Si se prueba, comparar una sustitución parcial contra la receta local vigente, con un único factor variable. Registrar base seca/húmeda, colonización, contaminación, condensación y temperatura del núcleo.',
      sourceLabel: 'Le, Nguyen y Vu (2026), Academia Journal of Biology 48(1), 155–164. Publicado el 24 de marzo de 2026.',
      sourceUrl: 'https://doi.org/10.15625/2615-9023/23267',
    }),
    Object.freeze({
      id: 'lit-hericium-paja-jengibre-2026',
      speciesKey: 'lions_mane',
      species: 'Melena de león · Hericium erinaceus',
      title: 'Paja de jengibre al 15% en mezcla con cascarilla de algodón',
      publicationDate: '2026-03-05',
      phase: 'Incubación y dos flushes de fructificación',
      evidenceLevel: 'Estudio primario revisado por pares; tres cepas de H. erinaceus y diez bolsas por tratamiento y cepa; respuesta dependiente de cepa.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Cascarilla de algodón', pct: 83 }),
        Object.freeze({ name: 'Paja de jengibre', pct: 15 }),
        Object.freeze({ name: 'Yeso', pct: 1 }),
        Object.freeze({ name: 'Superfosfato de calcio', pct: 1 }),
      ]),
      controlIngredients: Object.freeze([
        Object.freeze({ name: 'Cascarilla de algodón', pct: 90 }),
        Object.freeze({ name: 'Salvado de trigo', pct: 8 }),
        Object.freeze({ name: 'Yeso', pct: 1 }),
        Object.freeze({ name: 'Superfosfato de calcio', pct: 1 }),
      ]),
      formulaBasis: 'La variante optimizada indica 15% de paja, 1% de yeso y 1% de superfosfato; 83% de cascarilla es el balance aritmético. El control publicado era 90% cascarilla, 8% salvado de trigo, 1% yeso y 1% superfosfato. La base húmeda/seca no está explicitada para transferirla al formulador.',
      method: 'Tres cepas seleccionadas de H. erinaceus; diez bolsas por tratamiento y cepa. Esterilización reportada a 121 °C y 0,12–0,14 MPa durante 3 h. El método lista salvado de trigo (8%) en el control pero lo omite en las variantes con paja; esa diferencia confunde la comparación y no permite atribuir todo el cambio a la paja.',
      testedConditions: 'Incubación: 25 °C y 60–70% HR. Fructificación: 23–26 °C, 87–93% HR y 700–1000 ppm CO₂. El artículo describe dos cosechas entre los días 22 y 40.',
      observedResult: 'Con 15% de paja, la BE de H9 subió de 45,69% a 54,85% (+9,16 puntos porcentuales); H4 subió 1,23% y H10 bajó significativamente 8,87%. El crecimiento micelial disminuyó al aumentar la paja. El artículo informa un descenso de FRAP en las tres cepas (H4 −132,34%, H9 −30,22%, H10 −108,71%); dos magnitudes superan 100%, por lo que se conserva la dirección reportada y no se interpreta su tamaño sin aclarar normalización y unidades. La calidad global mejoró para H4, no para H9/H10.',
      limitation: 'La materia prima basal fue cascarilla de algodón y paja de jengibre caracterizada en China. La omisión de 8% de salvado en el tratamiento frente al control es un factor de confusión; las respuestas también divergen entre H4, H9 y H10. Los ingredientes, cepas y ambiente no equivalen al piloto de Tenjo; no usar como receta de producción.',
      nextStep: 'Si se evalúa un residuo local constante, comparar control y sustitución en la misma cepa, manteniendo iguales salvado, minerales, humedad, masa y ciclo térmico. Registrar temperatura del núcleo, colonización, contaminación, BE y kg vendibles por flush; no combinar variables.',
      sourceLabel: 'Zhang et al. (2026), Foods 15(5), 898. Publicado el 5 de marzo de 2026.',
      sourceUrl: 'https://doi.org/10.3390/foods15050898',
    }),
    Object.freeze({
      id: 'lit-shiitake-rastrojo-sorgo-2020',
      speciesKey: 'shiitake',
      species: 'Shiitake · Lentinula edodes',
      title: 'Rastrojo de sorgo como sustrato único',
      publicationDate: '2020',
      phase: 'Incubación y fructificación',
      evidenceLevel: 'Estudio primario revisado por pares; cuatro cepas; verificado solo en el resumen.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Rastrojo de sorgo', pct: 100 }),
      ]),
      formulaBasis: 'Sustrato lignocelulósico único según el resumen; humedad, pH y aditivos minerales no verificados.',
      method: 'Comparación de rastrojo de sorgo, bagazo de caña, poda de viñedo y virutas de encino con cuatro cepas.',
      testedConditions: 'Condiciones de incubación y fructificación no verificadas en texto completo.',
      observedResult: 'La cepa IE-256 en rastrojo de sorgo dio la mayor EB del ensayo (145,11%) y el mayor contenido fenólico (2,7197 mg GAE/g).',
      limitation: 'Respuesta dependiente de cepa (IE-256, México). Sin disponibilidad local de rastrojo de sorgo confirmada en Tenjo.',
      nextStep: 'Comparar contra la receta local vigente cambiando un solo factor; registrar base seca/húmeda, colonización, contaminación, BE por oleada y días de ciclo.',
      sourceLabel: 'Gaitán-Hernández et al. (2020), Emirates Journal of Food and Agriculture.',
      sourceUrl: 'https://www.ejfa.me/index.php/journal/article/view/2076',
    }),
    Object.freeze({
      id: 'lit-shiitake-sauce-salvado-trigo-unne',
      speciesKey: 'shiitake',
      species: 'Shiitake · Lentinula edodes',
      title: 'Chips de sauce con salvado de trigo',
      publicationDate: '2020',
      phase: 'Incubación y 1–4 oleadas (máx. 124 días)',
      evidenceLevel: 'Estudio primario revisado por pares; dos cepas comerciales; EB verificada en el resumen, proporciones no.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Chips de madera de sauce', pct: 76 }),
        Object.freeze({ name: 'Salvado de trigo', pct: 24 }),
      ]),
      formulaBasis: 'El artículo no fija 76:24: formula cada mezcla ajustando el nitrógeno total al 0,8% a partir del análisis de cada residuo (chips de sauce 0,43% N; salvado de trigo 2,01% N) más carbonato o sulfato de calcio. El 76:24 mostrado es un valor aproximado; la Tabla 1 con los porcentajes exactos no está en los pasajes disponibles.',
      method: 'Cepas M3790 (banco Mycelia, Bélgica) y B05 (Centro PyME-ADENEU, Neuquén) en residuos lignocelulósicos de la Patagonia, suplementados con salvado de trigo o bagazo de cebada.',
      testedConditions: 'Remojo 24 h, 56–68% de humedad, autoclave 90 min a 121 °C, inóculo 7% p/p según la síntesis; los pasajes extraídos no reproducen la tabla de condiciones completa.',
      observedResult: 'M3790 en chips de sauce con salvado de trigo (ChS-ST) alcanzó 118,86% de EB, la más alta del ensayo; VL-ST dio 88,73%. B05 quedó muy por debajo (ChS-ST 54,72%).',
      limitation: 'Sauce de Patagonia; respuesta dependiente de cepa (M3790 ≫ B05). Los porcentajes exactos de las 8 formulaciones deben leerse en el PDF de SciELO.',
      nextStep: 'Comparar contra la receta local vigente cambiando un solo factor; registrar base seca/húmeda, colonización, contaminación, BE por oleada y días de ciclo.',
      sourceLabel: 'Roggero Luque, Rugolo y Barroetaveña (2022), Bonplandia 31(2), 115–128 (IBONE-UNNE).',
      sourceUrl: 'https://www.scielo.org.ar/pdf/bonpi/v31n2/1853-8460-bonpi-31-02-115.pdf',
    }),
    Object.freeze({
      id: 'lit-shiitake-cascarilla-girasol-2002',
      speciesKey: 'shiitake',
      species: 'Shiitake · Lentinula edodes',
      title: 'Cascarilla de girasol con yeso y carbonato',
      publicationDate: '2002',
      phase: 'Incubación y fructificación en troncos sintéticos',
      evidenceLevel: 'Estudio primario revisado por pares; cepa Somycel 4055; el salvado de trigo no cambió la EB ni la productividad de forma significativa.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Cascarilla de semilla de girasol', pct: 93.75 }),
        Object.freeze({ name: 'Yeso (CaSO₄)', pct: 5 }),
        Object.freeze({ name: 'Carbonato de calcio (CaCO₃)', pct: 1.25 }),
      ]),
      formulaBasis: 'Fórmula simple normalizada a base seca desde 37,5% cascarilla, 2% CaSO₄, 0,5% CaCO₃ y 60% agua (peso húmedo). Las variantes con salvado mantienen fijo el 37,5% lignocelulósico en proporciones 8:2 y 9:1 (cascarilla:salvado) y no difieren significativamente (P < 0,05).',
      method: 'Troncos sintéticos de aserrín de álamo, salvado de trigo o cascarilla de girasol molida; cepa Somycel 4055.',
      testedConditions: 'Descontaminación en tambor rotatorio metálico ~2,5 h a 32 rpm con 2 ppm de Bavistin FL (carbendazim); ciclo de 55 días y 2 oleadas (días 35 y 55). El fungicida no se transfiere al piloto sin revisión regulatoria.',
      observedResult: 'La fórmula simple logró 108% de EB en 55 días. Agregar salvado de trigo (8:2 o 9:1) no mejoró la EB ni la productividad de forma significativa.',
      limitation: 'Cascarilla de girasol de Argentina; no confirmada como residuo local disponible. No usar carbendazim en el sustrato sin revisión regulatoria.',
      nextStep: 'Comparar contra la receta local vigente cambiando un solo factor; registrar base seca/húmeda, colonización, contaminación, BE por oleada y días de ciclo.',
      sourceLabel: 'Curvetto et al. (2002), HortTechnology 12(4), 652–655.',
      sourceUrl: 'https://journals.ashs.org/downloadpdf/view/journals/horttech/12/4/article-p652.pdf',
    }),
    Object.freeze({
      id: 'lit-shiitake-encino-olote-c-agro2-2015',
      speciesKey: 'shiitake',
      species: 'Shiitake · Lentinula edodes',
      title: 'C-Agro2: aserrín de encino, olote y rastrojo de maíz',
      publicationDate: '2015',
      phase: 'Incubación y 3 cosechas (265 días)',
      evidenceLevel: 'Estudio primario revisado por pares; una cepa (CP-CA1); EB verificada en el resumen.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Aserrín de encino', pct: 60 }),
        Object.freeze({ name: 'Olote de maíz triturado', pct: 28.5 }),
        Object.freeze({ name: 'Rastrojo de maíz', pct: 10 }),
        Object.freeze({ name: 'Yeso (CaSO₄)', pct: 1.5 }),
      ]),
      formulaBasis: 'Por 100 kg de mezcla seca, más 150 L de agua según síntesis secundaria.',
      method: 'Bloques sintéticos con residuos agroforestales de la Sierra Norte de Puebla; tres formulaciones.',
      testedConditions: 'Síntesis secundaria: pH 8,2 antes y 7,5 tras esterilizar 60 min a 121 °C; inóculo 12,5% en sorgo; incubación 28 °C por 4 meses; choque frío 24 h a 5 °C.',
      observedResult: 'C-Agro2 alcanzó 100,50% de EB a 265 días. Tasa de producción 0,33% (el artículo; la síntesis decía 1,30%).',
      limitation: 'Ciclo de 265 días y tasa de producción baja; una sola cepa mexicana.',
      nextStep: 'Comparar contra la receta local vigente cambiando un solo factor; registrar base seca/húmeda, colonización, contaminación, BE por oleada y días de ciclo.',
      sourceLabel: 'Romero-Arenas et al. (2015), Revista Mexicana de Ciencias Agrícolas.',
      sourceUrl: 'https://www.redalyc.org/pdf/2631/263140688007.pdf',
    }),
    Object.freeze({
      id: 'lit-shiitake-bagazo-salvado-arroz-2003',
      speciesKey: 'shiitake',
      species: 'Shiitake · Lentinula edodes',
      title: 'Bagazo de caña con 25% de salvado de arroz',
      publicationDate: '2003',
      phase: 'Incubación y 4 oleadas (~230 días)',
      evidenceLevel: 'Estudio primario revisado por pares; verificado en el resumen.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Bagazo de caña de azúcar', pct: 80 }),
        Object.freeze({ name: 'Salvado de arroz', pct: 20 }),
      ]),
      formulaBasis: 'El artículo expresa el salvado como 25% del peso seco de bagazo (80:20 sobre la mezcla). La melaza (0, 30 o 60 g/kg) se añadía disuelta en el agua y no figura en los porcentajes.',
      method: 'Bloques de 1,2 kg esterilizados 120 min a 121 °C; inóculo 4,7%; humedad 60%.',
      testedConditions: 'Niveles de salvado de arroz y de melaza de caña.',
      observedResult: '98,42% de EB con 25% de salvado y 99,84% con 30% a ~230 días. La melaza a 60 g/kg aumentó la producción acumulada 90,3% en la primera y 23,6% en la segunda (aumento relativo, no EB). El 15% de salvado dio la mejor proporción comercializable.',
      limitation: 'No se confirma que la EB de 99,84% corresponda a la dosis de 60 g/kg de melaza. Ciclo largo.',
      nextStep: 'Comparar 15% contra 25% de salvado de arroz sobre la receta local, como factor único.',
      sourceLabel: 'Rossi et al. (2003), Brazilian Journal of Microbiology 34(1), 66–71.',
      sourceUrl: 'https://www.scielo.br/j/bjm/a/nMHQPLQtRpLmh9xSBjqVg9n/?lang=en',
    }),
    Object.freeze({
      id: 'lit-shiitake-cenicafe-subproductos-cafe-2001',
      speciesKey: 'shiitake',
      species: 'Shiitake · Lentinula edodes',
      title: 'Subproductos del café: aserrín de cafeto y borra (Cenicafé AT287)',
      publicationDate: '2001',
      phase: 'Ciclo artesanal/semi-industrial completo',
      evidenceLevel: 'Avance técnico institucional (Cenicafé) validado en la zona cafetera colombiana; autoría, especie y fórmula confirmadas en el resumen, EB no leída en texto completo.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Borra de café', pct: 44 }),
        Object.freeze({ name: 'Aserrín de tronco de cafeto', pct: 40 }),
        Object.freeze({ name: 'Salvado de trigo', pct: 14 }),
        Object.freeze({ name: 'Carbonato de calcio (CaCO₃)', pct: 1 }),
        Object.freeze({ name: 'Azúcar', pct: 1 }),
      ]),
      formulaBasis: 'Porcentajes en base seca según el avance técnico; las cantidades húmedas varían con la humedad de cada material (humedad final objetivo 58–62%).',
      method: 'Inóculo 2% en base húmeda. Esterilización en autoclave o, sin autoclave, baño María 90–100 °C por 9 h tras ebullición. Choque frío 4–8 °C por 24 h.',
      testedConditions: 'Zona cafetera de Colombia, 1.300–1.700 m s. n. m., producción artesanal y semi-industrial.',
      observedResult: 'Reporta hasta 75% de EB en condiciones óptimas (umbral de rentabilidad >50%). La cifra no se verificó en texto completo.',
      limitation: 'El tronco de cafeto NO está disponible en la Sabana de Bogotá (no es zona cafetera, 2.600 m): sustituirlo por aserrín local deja de ser la fórmula validada por Cenicafé. La borra sí es abundante en cafeterías urbanas. Altitud y clima distintos a Tenjo.',
      nextStep: 'Si se ensaya en Tenjo, sustituir el tronco de cafeto por aserrín de madera dura local y comparar contra la receta vigente, cambiando un solo factor; registrar humedad, colonización, contaminación, BE y kg vendibles por oleada.',
      sourceLabel: 'Cenicafé, Avance Técnico 287 (Jaramillo-López y Rodríguez-Valencia, 2001).',
      sourceUrl: 'https://doi.org/10.38141/10779/0287',
    }),
    Object.freeze({
      id: 'lit-shiitake-chontaduro-sorgo-fes-2024',
      speciesKey: 'shiitake',
      species: 'Shiitake · Lentinula edodes',
      title: 'Cáscara de chontaduro con harina de sorgo (bioactivos)',
      publicationDate: '2024',
      phase: 'Fermentación en estado sólido; NO fructificación de cuerpos',
      evidenceLevel: 'Estudio primario revisado por pares; dirección confirmada en el resumen; orientado a β-glucanos, no a rendimiento de cuerpos fructíferos.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Cáscara de chontaduro (Bactris gasipaes)', pct: 80 }),
        Object.freeze({ name: 'Harina de sorgo', pct: 20 }),
      ]),
      formulaBasis: 'Proporción 80:20 en cultivo axénico y fermentación en estado sólido. No es una receta de fructificación: mide acumulación de bioactivos.',
      method: 'Fermentación en estado sólido con micelio de L. edodes sobre cáscaras de chontaduro suplementadas con harina de sorgo.',
      testedConditions: 'Laboratorio; enfoque nutracéutico y de valorización de residuos.',
      observedResult: 'Alto contenido de β-glucanos (29,53 g/100 g reportado en el hongo en el trabajo relacionado de 2023; 22,84 g/100 g en micelio).',
      limitation: 'Es fermentación en estado sólido para bioactivos, NO cultivo de cuerpos fructíferos: no da EB comparable. La cáscara de chontaduro no es un residuo local de la Sabana. No usar como receta de producción de hongo fresco.',
      nextStep: 'Línea de valor agregado (β-glucanos), no de fructificación. Evaluar solo si el proyecto abre una línea de bioactivos con un residuo local disponible.',
      sourceLabel: 'Timm et al. (2024), bioconversión de cáscaras de chontaduro por Lentinula edodes (ICBC 2024).',
      sourceUrl: 'https://proceedings.science/icbc/icbc-2024/papers/peach-palm-shells-bioconversion-by-lentinula-edodes-potential-as-a-new-nutraceut',
    }),

    Object.freeze({
      id: 'lit-hericium-olote-mahe1-2026',
      speciesKey: 'lions_mane',
      species: 'Melena de león · Hericium erinaceus',
      title: 'Olote de maíz como sustrato único (MA-He1)',
      publicationDate: '2026-08-25',
      phase: 'Fructificación en bolsas; ensayo comparativo de residuos',
      evidenceLevel: 'Estudio primario revisado por pares; una cepa MA-He1 confirmada por ITS; el artículo tiene inconsistencias de resumen y rotulado metodológico.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Olote de maíz triturado', pct: 100 }),
      ]),
      formulaBasis: 'Tratamiento de residuo único; 100% describe el material lignocelulósico del tratamiento, no el agua de hidratación. No se infiere una proporción de agua ni una base de masa distinta de lo que el artículo detalla.',
      method: 'Bolsa filtrante con 6 kg de sustrato húmedo, inóculo 1:10; tratamiento térmico 121 °C/60 min; incubación a 26 ± 2 °C hasta colonización. El paper identifica MA-He1, pero una frase llama al inóculo MA-Ee1.',
      testedConditions: 'Fructificación a 26–28 °C y HR 70–80%, luz indirecta, extracción 60 min cada 8 h. El ambiente no se comparó factorialmente.',
      observedResult: 'BE reportada 64,72%, similar al control de mezcla (63,58%). El resumen concluye que el rastrojo tiene alto potencial, aunque cifras, figuras y conclusión del cuerpo favorecen olote/control; tratar el ranking con confianza moderada.',
      limitation: 'Un aislado de Puebla, bolsas de 6 kg y condiciones cálidas. C:N fue estimado y el manuscrito imprime una fórmula de C:N aparentemente invertida. No es una receta validada para Tenjo ni un setpoint de fructificación.',
      nextStep: 'Solo como hipótesis: con spawn local identificado, comparar el control vigente con reemplazos de olote al 10% y 20% de la fracción leñosa en base seca; sostener iguales humedad, spawn y tratamiento térmico; medir colonización, contaminación, primordios, BE y morfología. No introducir el tratamiento 100% a producción.',
      sourceLabel: 'Barajas-Montiel et al. (2026), paper_085, Tropical and Subtropical Agroecosystems 29, art. 072.',
      sourceUrl: 'https://doi.org/10.56369/tsaes.6789',
    }),
    Object.freeze({
      id: 'lit-hericium-control-encino-olote-mahe1-2026',
      speciesKey: 'lions_mane',
      species: 'Melena de león · Hericium erinaceus',
      title: 'Mezcla control de encino, zacate de trigo y olote (MA-He1)',
      publicationDate: '2026-08-25',
      phase: 'Fructificación en bolsas; control del ensayo de residuos',
      evidenceLevel: 'Estudio primario revisado por pares; una cepa MA-He1 confirmada por ITS; el artículo tiene inconsistencias de resumen y rotulado metodológico.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Aserrín de encino', pct: 50 }),
        Object.freeze({ name: 'Zacate de trigo', pct: 30 }),
        Object.freeze({ name: 'Olote de maíz molido', pct: 20 }),
      ]),
      formulaBasis: 'Mezcla control 50:30:20 reportada por el artículo. La base porcentual y la hidratación no deben reinterpretarse; agua y tratamiento térmico se describen aparte.',
      method: 'Bolsa filtrante con 6 kg de sustrato húmedo, inóculo 1:10; tratamiento térmico 121 °C/60 min; incubación a 26 ± 2 °C hasta colonización. El paper identifica MA-He1, pero una frase llama al inóculo MA-Ee1.',
      testedConditions: 'Fructificación a 26–28 °C y HR 70–80%, luz indirecta, extracción 60 min cada 8 h. El ambiente no se comparó factorialmente.',
      observedResult: 'BE reportada 63,58%; el control quedó cerca del olote (64,72%) y tuvo la mayor tasa productiva media reportada. El resumen final destaca rastrojo, en tensión con las cifras y la conclusión principal del artículo.',
      limitation: 'Un aislado y materias primas de Puebla; el zacate de trigo presentó problemas de compactación/aireación y colonización irregular. C:N estimado; no copiar la formulación ni sus condiciones como receta local.',
      nextStep: 'Usar solo como referencia de formulación en una futura matriz de Hericium, después de identificar spawn local. Medir densidad/porosidad, humedad, contaminación y resultados por bolsa; repetir en otra corrida antes de cualquier decisión.',
      sourceLabel: 'Barajas-Montiel et al. (2026), paper_085, Tropical and Subtropical Agroecosystems 29, art. 072.',
      sourceUrl: 'https://doi.org/10.56369/tsaes.6789',
    }),
    Object.freeze({
      id: 'lit-hericium-arroz-integral-botella-2026',
      speciesKey: 'lions_mane',
      species: 'Melena de león · Hericium erinaceus',
      title: 'Arroz integral hidratado en botella (perfil metabólico)',
      publicationDate: '2026-06',
      phase: 'Cultivo en botella con fructificación; estudio de composición',
      evidenceLevel: 'Estudio primario revisado por pares; una cepa de Corea del Sur; centrado en metabolitos y ensayo antibacteriano in vitro, sin ventaja de rendimiento demostrada.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Arroz integral', pct: 46.15 }),
        Object.freeze({ name: 'Agua de hidratación', pct: 53.85 }),
      ]),
      formulaBasis: 'La fuente informa 60 g de arroz integral + 70 mL de agua por botella de 750 cc; porcentajes de interfaz normalizados sobre 130 g aproximados, asumiendo 1 g/mL para el agua. El inóculo líquido (20 mL) se añade aparte.',
      method: 'Botella PP de 750 cc; esterilización 121 °C/20 min; inoculación con 20 mL de cultivo líquido; una cepa provista por C&G Agricultural Association, Sejong.',
      testedConditions: '14 días en oscuridad a 25 °C y >65% HR; luego 42 días con luz a 20 °C y >85% HR.',
      observedResult: 'El sustrato cambió el perfil químico: el arroz integral mostró más NDPIH y el aserrín más hericene A. La actividad frente a H. pylori se midió in vitro; el estudio no demuestra superioridad de EB o rendimiento del arroz.',
      limitation: 'Sistema de botella, una cepa y medio alimentario rico; no equivale a bloques de aserrín comerciales. Ensayos in vitro no sustentan claims clínicos. Los porcentajes de esta interfaz son una normalización, no los porcentajes publicados.',
      nextStep: 'Conservar como referencia de I+D de composición. Si se prueba localmente, usar pocas botellas y un control de aserrín, identificar la cepa y medir contaminación, masa fresca, BE y costos; no desplazar la receta activa.',
      sourceLabel: 'Ryu et al. (2026), paper_086, Future Foods 13, 100903.',
      sourceUrl: 'https://doi.org/10.1016/j.fufo.2026.100903',
    }),
    Object.freeze({
      id: 'lit-shiitake-808-stage-proteome-2026',
      speciesKey: 'shiitake',
      species: 'Shiitake · Lentinula edodes',
      title: 'Fórmula de bloques usada en estudio proteómico de etapas (cepa 808)',
      publicationDate: '2026-04-14',
      phase: 'Colonización, brown film, primordios y cuerpo maduro; estudio proteómico',
      evidenceLevel: 'Estudio primario revisado por pares; cepa 808 (ACCC 52357), tres réplicas biológicas por etapa; la formulación es el sistema de estudio, no una receta optimizada.',
      ingredients: Object.freeze([
        Object.freeze({ name: 'Astillas de madera', pct: 80.88 }),
        Object.freeze({ name: 'Salvado de trigo', pct: 17.97 }),
        Object.freeze({ name: 'Yeso (CaSO₄)', pct: 1 }),
        Object.freeze({ name: 'KH₂PO₄', pct: 0.1 }),
        Object.freeze({ name: 'MgSO₄', pct: 0.05 }),
      ]),
      formulaBasis: 'El artículo informa 81%, 18%, 1%, 0,1% y 0,05% (suma 100,15% por redondeo). La vista muestra una normalización aproximada a 100%; humedad reportada 65% va por separado y no se incluye en esta suma.',
      method: 'Bolsas de 850 g; cepa 808 (ACCC 52357). Muestreo de tres réplicas biológicas en cada una de cuatro etapas. No compara formulaciones.',
      testedConditions: 'Oscuridad a 25 °C por 50 días; 10 días de fotoperiodo 12:12 para brown film; fructificación reportada a 20 °C y HR 58% con aspersión dos veces al día. Esas condiciones no se probaron como tratamientos comparativos.',
      observedResult: 'Proteómica identificó 2.043 proteínas y cambios etapa-específicos en CAZymes, laccasas y peroxidasas. El trabajo no establece que esta fórmula supere otras en rendimiento ni que 58% HR sea un óptimo.',
      limitation: 'Una cepa, una fórmula y n=3 por etapa; el estudio caracteriza biología por fase, no optimiza ingredientes o setpoints. No convertir esta composición o su ambiente en valores activos de Tenjo.',
      nextStep: 'Usar como referencia bibliográfica para definir registros por fase (cobertura, brown film, primordios y cosecha). Una comparación de formulación requiere spawn local trazable, control vigente y aprobación del ensayo.',
      sourceLabel: 'Hu et al. (2026), paper_087, Agriculture 16(8), 868.',
      sourceUrl: 'https://doi.org/10.3390/agriculture16080868',
    }),
  ]);

  const element = (doc, tag, text, className) => {
    const node = doc.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  const render = (doc) => {
    const section = element(doc, 'section', null, 'research-recipe-library');
    section.id = 'setas-research-recipe-library';
    section.setAttribute('aria-labelledby', 'setas-research-recipe-title');
    section.style.cssText = 'margin-top:24px;padding:16px;border:1px solid var(--border-hairline,#c9c1b3);background:var(--surface-page,#faf8f3);';
    const heading = element(doc, 'h3', 'Formulaciones de investigación guardadas');
    heading.id = 'setas-research-recipe-title';
    section.append(heading);
    const intro = element(doc, 'p', 'Referencias de literatura para diseñar ensayos. No forman parte de las recetas activas, del análisis de ingredientes ni de la preparación de lotes.');
    intro.setAttribute('role', 'note');
    section.append(intro);

    RECIPES.forEach(recipe => {
      const article = element(doc, 'article');
      article.dataset.researchRecipeId = recipe.id;
      article.style.cssText = 'margin-top:14px;padding:14px;border-top:1px solid var(--border-hairline,#c9c1b3);';
      const status = element(doc, 'p', 'REFERENCIA DE LITERATURA · NO VALIDADA EN TENJO · NO APROBADA PARA PRODUCCIÓN');
      status.style.cssText = 'font-family:var(--font-mono,monospace);font-size:11px;font-weight:700;';
      article.append(status);
      article.append(element(doc, 'h4', recipe.title));
      article.append(element(doc, 'p', recipe.species + ' · ' + recipe.phase));

      const list = element(doc, 'ul');
      recipe.ingredients.forEach(item => {
        list.append(element(doc, 'li', item.name + ': ' + item.pct + '%'));
      });
      article.append(list);

      if (recipe.controlIngredients) {
        article.append(element(doc, 'p', 'Fórmula de control reportada'));
        const controlList = element(doc, 'ul');
        recipe.controlIngredients.forEach(item => {
          controlList.append(element(doc, 'li', item.name + ': ' + item.pct + '%'));
        });
        article.append(controlList);
      }

      [
        ['Base de la fórmula', recipe.formulaBasis],
        ['Calidad y alcance de evidencia', recipe.evidenceLevel],
        ['Sistema y método', recipe.method],
        ['Condiciones reportadas', recipe.testedConditions],
        ['Resultado', recipe.observedResult],
        ['Límite de transferencia', recipe.limitation],
        ['Siguiente ensayo local', recipe.nextStep],
      ].forEach(([label, value]) => {
        const p = element(doc, 'p');
        const strong = element(doc, 'strong', label + ': ');
        p.append(strong, doc.createTextNode(value));
        article.append(p);
      });

      const source = element(doc, 'a', recipe.sourceLabel);
      source.href = recipe.sourceUrl;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      article.append(source);
      section.append(article);
    });
    return section;
  };

  const mount = (doc) => {
    const panel = doc.getElementById('recetario-panel');
    if (!panel || doc.getElementById('setas-research-recipe-library')) return false;
    panel.append(render(doc));
    return true;
  };

  const api = Object.freeze({ recipes: RECIPES, render, mount });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.SetasResearchRecipeLibrary = api;

  if (root && root.document) {
    const doc = root.document;
    const tryMount = () => mount(doc);
    tryMount();
    const observer = new MutationObserver(() => tryMount());
    observer.observe(doc.documentElement, { childList: true, subtree: true });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

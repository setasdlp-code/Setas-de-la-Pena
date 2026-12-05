'use strict';

// Referencias bibliográficas de formulaciones: se muestran en el Recetario,
// pero no ingresan a setas_v6, al análisis del Formulador ni a Producción.
// Estas recetas conservan porcentajes reportados; no sustituyen pruebas locales.
(function (root) {
  const RECIPES = Object.freeze([
    Object.freeze({
      id: 'lit-shiitake-acacia-tusa-arroz-2026',
      speciesKey: 'shiitake',
      species: 'Shiitake · Lentinula edodes',
      title: 'Aserrín de acacia, tusa y salvado de arroz',
      publicationDate: '2026-03-24',
      phase: 'Incubación de micelio; no evaluó fructificación',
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
      ingredients: Object.freeze([
        Object.freeze({ name: 'Cascarilla de algodón', pct: 83 }),
        Object.freeze({ name: 'Paja de jengibre', pct: 15 }),
        Object.freeze({ name: 'Yeso', pct: 1 }),
        Object.freeze({ name: 'Superfosfato de calcio', pct: 1 }),
      ]),
      formulaBasis: 'La publicación indica 15% de paja y lista cascarilla de algodón, yeso y superfosfato de calcio; 83% de cascarilla es el balance aritmético para completar 100%. La base húmeda/seca no se transfiere al formulador.',
      method: 'Tres cepas seleccionadas de H. erinaceus; diez bolsas por tratamiento y cepa. Esterilización reportada a 121 °C por 3 h. La sección de optimización no lista salvado de trigo en la variante con jengibre, aunque el control convencional sí llevaba 8%; se conserva esa diferencia del método publicado.',
      testedConditions: 'Incubación: 25 °C y 60–70% HR. Fructificación: 23–26 °C, 87–93% HR y 700–1000 ppm CO₂. El artículo describe dos cosechas entre los días 22 y 40.',
      observedResult: 'Para la cepa H9, la BE pasó de 45,69% en el control a 54,85% con 15% de paja de jengibre (+9,16 puntos). La velocidad de crecimiento micelial disminuyó con la adición; FRAP también bajó en las tres cepas. El resultado y la respuesta sensorial fueron dependientes de cepa.',
      limitation: 'La materia prima basal fue cascarilla de algodón y el residuo fue paja de jengibre caracterizada en China. Ni los ingredientes ni el régimen ambiental son equivalentes al piloto de Tenjo; no usar como receta de producción.',
      nextStep: 'Solo si hay un residuo local constante: ensayo pequeño contra control concurrente, misma cepa y proceso. Medir colonización, contaminación, BE, rendimiento vendible por flush y morfología.',
      sourceLabel: 'Zhang et al. (2026), Foods 15(5), 898. Publicado el 5 de marzo de 2026.',
      sourceUrl: 'https://doi.org/10.3390/foods15050898',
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

      [
        ['Base de la fórmula', recipe.formulaBasis],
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

'use strict';

// Use the original recipe pages for quantities, instructions and credits.
(() => {
  const recipes = document.querySelectorAll('.editorial-inline-recipe');
  if (!recipes.length) return;
  const source = new URL(recipes[0].querySelector('.editorial-recipe-link').href);
  source.hash = '';
  let recipeBook;

  function loadBook() {
    recipeBook ??= fetch(source).then(async response => {
      if (!response.ok) throw new Error('Recetario no disponible');
      return new DOMParser().parseFromString(await response.text(), 'text/html');
    }).catch(error => {
      recipeBook = undefined;
      throw error;
    });
    return recipeBook;
  }

  async function showRecipe(recipe) {
    const body = recipe.querySelector('.editorial-recipe-body');
    if (body.hasAttribute('aria-busy') || body.querySelector('.recipe-method')) return;
    body.setAttribute('aria-busy', 'true');
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'Cargando la receta…';
    body.replaceChildren(status);
    try {
      const book = await loadBook();
      const original = book.getElementById(recipe.id);
      const details = original?.querySelector('.recipe-details');
      if (!details?.querySelector('.recipe-method')) throw new Error('Receta no disponible');
      details.querySelectorAll('a[href]').forEach(link => {
        link.href = new URL(link.getAttribute('href'), source).href;
      });
      const metadata = original.querySelectorAll('.recipe-chip, .recipe-status, .recipe-meta');
      const instructions = [...details.children].filter(node => node.tagName !== 'SUMMARY');
      body.replaceChildren(...[...metadata, ...instructions].map(node => node.cloneNode(true)));
    } catch {
      status.textContent = 'La receta no se pudo cargar. El enlace al recetario abre la preparación completa.';
    } finally {
      body.removeAttribute('aria-busy');
    }
  }

  for (const recipe of recipes) {
    recipe.addEventListener('toggle', () => {
      if (recipe.open) showRecipe(recipe);
    });
  }
})();

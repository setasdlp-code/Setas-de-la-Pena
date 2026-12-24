'use strict';
// Preserve previously shared homepage fragments after moving sections to their own pages.
(() => {
  const routes = { '#coleccion': '/setas', '#setas-portada': '/setas', '#cuaderno': '/setas', '#en-la-cocina': '/cocina', '#para-chefs': '/restaurantes', '#origen': '/home', '#aprender': '/mundo-micelar' };
  const explorer = /^#(mundos$|mundo-|(shiitake|melena|eryngii)-)/;
  function resolveSection() {
    if (explorer.test(location.hash) && !document.getElementById(location.hash.slice(1))) {
      location.replace(`/mundos${location.search}${location.hash}`);
      return;
    }
    const target = routes[location.hash];
    const fragment = { '#origen': '#inicio', '#setas-portada': '#coleccion' }[location.hash] || location.hash;
    if (target && !document.getElementById(location.hash.slice(1))) location.replace(`${target}${location.search}${fragment}`);
  }
  window.addEventListener('hashchange', resolveSection);
  resolveSection();
})();

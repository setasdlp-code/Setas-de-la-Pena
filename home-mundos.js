'use strict';
// «Entrar en su mundo»: one species at a time, read chapter by chapter.
// Without JavaScript the three worlds and all their chapters stay readable in order.
(() => {
  const section = document.querySelector('#mundos');
  if (!section) return;
  const tabs = [...section.querySelectorAll('[role="tab"]')];
  const worlds = [...section.querySelectorAll('.mundo')];
  if (!tabs.length || tabs.length !== worlds.length) return;

  function setupWorld(world) {
    const chapters = [...world.querySelectorAll('.capitulo')];
    const name = world.querySelector('.mundo-reader > h2').textContent;
    const nav = document.createElement('nav');
    nav.className = 'capitulos-nav';
    nav.setAttribute('aria-label', `Capítulos de ${name.toLowerCase()}`);
    const list = document.createElement('ol');
    chapters.forEach((chapter, index) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-controls', chapter.id);
      button.innerHTML = `<span class="capitulos-nav-num">${String(index + 1).padStart(2, '0')}</span>`;
      const label = document.createElement('span');
      label.className = 'capitulos-nav-label';
      label.textContent = chapter.dataset.tema;
      button.append(label);
      button.addEventListener('click', () => show(world, index, { focus: true, updateHash: true }));
      item.append(button);
      list.append(item);
    });
    nav.append(list);
    world.querySelector('.mundo-facts').after(nav);

    const steps = document.createElement('div');
    steps.className = 'capitulos-pasos';
    steps.innerHTML = '<button type="button" class="cap-prev"><span aria-hidden="true">←</span> Anterior</button><p class="cap-count" aria-live="polite"></p><button type="button" class="cap-next">Siguiente <span aria-hidden="true">→</span></button>';
    world.querySelector('.capitulos').after(steps);
    steps.querySelector('.cap-prev').addEventListener('click', () => show(world, world._index - 1, { updateHash: true }));
    steps.querySelector('.cap-next').addEventListener('click', () => show(world, world._index + 1, { updateHash: true }));
    // Numbered pins on the plate: the plate itself is a way into the chapters.
    const frame = world.querySelector('.mundo-plate-frame');
    chapters.forEach((chapter, index) => {
      chapter.setAttribute('tabindex', '-1');
      if (chapter.dataset.x === undefined) return;
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'mundo-pin';
      pin.dataset.index = String(index);
      pin.style.setProperty('--x', `${chapter.dataset.x}%`);
      pin.style.setProperty('--y', `${chapter.dataset.y}%`);
      pin.setAttribute('aria-label', `${chapter.dataset.parte}: capítulo ${index + 1}, ${chapter.dataset.tema.toLowerCase()}`);
      pin.innerHTML = `<span aria-hidden="true">${index + 1}</span>`;
      pin.addEventListener('click', () => show(world, index, { focus: true, updateHash: true }));
      frame.append(pin);
    });
    world._chapters = chapters;
    world._index = 0;
    world.setAttribute('role', 'tabpanel');
    world.setAttribute('aria-labelledby', `tab-${world.dataset.mundo}`);
  }

  function show(world, index, { focus = false, updateHash = false } = {}) {
    const chapters = world._chapters;
    const next = Math.max(0, Math.min(chapters.length - 1, index));
    world._index = next;
    const chapter = chapters[next];
    chapters.forEach((item, i) => { item.hidden = i !== next; });
    world.querySelectorAll('.capitulos-nav button').forEach((button, i) => {
      if (i === next) {
        button.setAttribute('aria-current', 'step');
        // On narrow screens the row scrolls sideways: keep the current chapter in view
        // without moving the page vertically.
        const row = button.closest('ol');
        if (row.scrollWidth > row.clientWidth) {
          const left = button.offsetLeft - row.offsetLeft;
          if (left < row.scrollLeft || left + button.offsetWidth > row.scrollLeft + row.clientWidth) {
            row.scrollTo({ left: left - 8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
          }
        }
      } else button.removeAttribute('aria-current');
    });
    const story = chapter.dataset.vista === 'historia';
    const stage = world.querySelector('.mundo-stage');
    stage.classList.toggle('is-story', story);
    world.querySelectorAll('.mundo-story').forEach(figure => {
      figure.hidden = !story || figure.dataset.capitulo !== chapter.id;
      figure.classList.toggle('is-revealed', !figure.hidden);
    });
    world.querySelector('.mundo-plate').hidden = story;
    world.querySelectorAll('.mundo-pin').forEach(pin => pin.classList.toggle('is-active', Number(pin.dataset.index) === next));
    const lens = world.querySelector('.mundo-lens');
    const hasLens = !story && chapter.dataset.x !== undefined;
    lens.hidden = !hasLens;
    if (hasLens) {
      lens.style.setProperty('--x', `${chapter.dataset.x}%`);
      lens.style.setProperty('--y', `${chapter.dataset.y}%`);
      lens.classList.toggle('is-left', Number(chapter.dataset.x) > 55);
      lens.querySelector('.mundo-lens-label').textContent = chapter.dataset.parte || '';
    }
    world.querySelector('.cap-count').textContent = `Capítulo ${next + 1} de ${chapters.length} · ${chapter.dataset.tema}`;
    world.querySelector('.cap-prev').disabled = next === 0;
    world.querySelector('.cap-next').disabled = next === chapters.length - 1;
    chapter.classList.remove('is-entering');
    void chapter.offsetWidth;
    chapter.classList.add('is-entering');
    if (focus) chapter.focus({ preventScroll: true });
    if (updateHash) history.replaceState(null, '', `${location.pathname}${location.search}#${chapter.id}`);
  }

  // Story prints sit in hidden figures. Fetch the active world's print only once the reader
  // interacts with the section, so the history chapter opens without a blank frame but the
  // initial page load does not download an image nobody sees.
  let interacted = false;
  function warm(world) {
    world.querySelectorAll('.mundo-story img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
  }
  ['pointerdown', 'focusin', 'touchstart'].forEach(type => section.addEventListener(type, () => {
    if (interacted) return;
    interacted = true;
    const active = worlds.find(world => !world.hidden);
    if (active) warm(active);
  }, { passive: true }));

  function select(key, { focusTab = false, chapterId = null, updateHash = false } = {}) {
    tabs.forEach(tab => {
      const active = tab.dataset.mundo === key;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    worlds.forEach(world => {
      const active = world.dataset.mundo === key;
      world.hidden = !active;
      if (!active) return;
      if (interacted) warm(world);
      const index = chapterId ? world._chapters.findIndex(chapter => chapter.id === chapterId) : world._index;
      show(world, index < 0 ? 0 : index, { updateHash });
    });
    section.dataset.activo = key;
  }

  worlds.forEach(setupWorld);
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab.dataset.mundo, { updateHash: true }));
    tab.addEventListener('keydown', event => {
      const moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
      if (!(event.key in moves)) return;
      event.preventDefault();
      const target = tabs[(moves[event.key] + tabs.length) % tabs.length];
      select(target.dataset.mundo, { focusTab: true, updateHash: true });
    });
  });

  // Arrow keys inside a world's reading area move between chapters.
  worlds.forEach(world => world.querySelector('.mundo-reader').addEventListener('keydown', event => {
    if (event.target.closest('a, [role="tab"]') || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
    if (!event.target.closest('.capitulo, .capitulos-pasos, .capitulos-nav')) return;
    event.preventDefault();
    show(world, world._index + (event.key === 'ArrowRight' ? 1 : -1), { focus: true, updateHash: true });
  }));

  function fromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return false;
    const target = document.getElementById(id);
    if (!target || !section.contains(target)) return false;
    const world = target.closest('.mundo');
    if (!world) return false;
    select(world.dataset.mundo, { chapterId: target.classList.contains('capitulo') ? target.id : null });
    return true;
  }

  section.classList.add('is-ready');
  section.querySelector('.mundos-tabs').hidden = false;
  section.querySelector('.mundos-hint').hidden = false;
  if (fromHash()) requestAnimationFrame(() => section.scrollIntoView({ block: 'start' }));
  else select(tabs[0].dataset.mundo);
  window.addEventListener('hashchange', () => { if (fromHash()) section.scrollIntoView({ block: 'start' }); });
})();

'use strict';
// Species text and all plate notes remain readable without scripting.
(() => {
  const page = document.querySelector('.editorial-page');
  if (!page) return;

  // The complete text is open in HTML for reading and printing without JS.
  page.querySelectorAll('details').forEach(details => { details.open = false; });

  page.querySelectorAll('.editorial-plate').forEach(plate => {
    const points = [...plate.querySelectorAll('[data-point]')];
    const notes = [...plate.querySelectorAll('[data-plate-note]')];
    if (!points.length || points.some(point => !notes.some(note => note.id === point.getAttribute('aria-controls')))) return;

    const select = point => {
      points.forEach(button => button.setAttribute('aria-pressed', String(button === point)));
      notes.forEach(note => { note.hidden = note.id !== point.getAttribute('aria-controls'); });
    };
    select(points[0]);
    points.forEach(point => {
      point.hidden = false;
      point.addEventListener('click', () => select(point));
    });
    const hint = plate.querySelector('.figure-hint');
    if (hint) hint.hidden = false;
  });

  // Anatomy plate: a part opens its note and brings the plate closer. One note at a time.
  let printing = false;
  page.querySelectorAll('.v2-hero').forEach(hero => {
    const frame = hero.querySelector('.v2-plate-frame');
    const list = hero.querySelector('.anatomy');
    const out = hero.querySelector('.plate-out');
    const pins = [...hero.querySelectorAll('.plate-pin')];
    const parts = [...hero.querySelectorAll('.anatomy-part')];
    if (!frame || !out || !parts.length) return;
    const render = () => {
      const open = parts.find(part => part.open);
      const chosen = open && pins.find(pin => pin.dataset.part === open.dataset.part);
      pins.forEach(pin => pin.setAttribute('aria-expanded', String(pin === chosen)));
      frame.classList.toggle('is-zoomed', Boolean(chosen));
      list.classList.toggle('has-open', Boolean(open));
      out.hidden = !chosen;
      for (const [name, source] of [['--zx', '--fx'], ['--zy', '--fy'], ['--zk', '--k']]) {
        if (chosen) frame.style.setProperty(name, chosen.style.getPropertyValue(source));
        else frame.style.removeProperty(name);
      }
    };
    // The close-up and its note are read together: move the page only if the note is out of view.
    const bringTogether = part => {
      const edge = page.querySelector('.editorial-toc').getBoundingClientRect().height + 12;
      const note = part.getBoundingClientRect();
      const plate = frame.getBoundingClientRect();
      if (note.top >= edge && note.bottom <= innerHeight && plate.top >= edge - 12) return;
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const start = innerWidth > 820 ? hero.getBoundingClientRect().top + 16 : plate.top;
      window.scrollBy({ top: start - edge, behavior: calm ? 'instant' : 'smooth' });
    };
    parts.forEach((part, index) => {
      const following = parts[(index + 1) % parts.length];
      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'anatomy-next';
      next.textContent = `Siguiente: ${following.querySelector('summary b').textContent} →`;
      next.addEventListener('click', () => {
        following.open = true;
        following.querySelector('summary').focus({ preventScroll: true });
      });
      part.append(next);
    });
    const hint = hero.querySelector('.plate-hint');
    if (hint) hint.hidden = false;
    parts.forEach(part => part.addEventListener('toggle', () => {
      if (printing) return;
      if (part.open) parts.forEach(other => { if (other !== part) other.open = false; });
      render();
      if (part.open) bringTogether(part);
    }));
    pins.forEach(pin => {
      const part = parts.find(item => item.dataset.part === pin.dataset.part);
      pin.setAttribute('role', 'button');
      pin.setAttribute('aria-controls', part.id);
      const choose = event => {
        // The note is already beside or right below the plate: do not jump to it.
        event.preventDefault();
        event.stopPropagation();
        part.open = !part.open;
      };
      pin.addEventListener('click', choose);
      pin.addEventListener('keydown', event => { if (event.key === ' ') choose(event); });
    });
    out.addEventListener('click', () => {
      const pin = pins.find(item => item.getAttribute('aria-expanded') === 'true');
      parts.forEach(part => { part.open = false; });
      render();
      pin?.focus({ preventScroll: true });
    });
    render();
  });

  // Mark the section at the reading edge, including when arriving by a shared link.
  const index = page.querySelector('.editorial-toc');
  const chapters = [...index.querySelectorAll('a')].map(link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
  }));
  const syncReadingOffset = () => {
    const height = index.getBoundingClientRect().height;
    // The bar is hidden on paper: keep its screen height for the next jump.
    if (height) document.documentElement.style.setProperty('--editorial-index-offset', `${height}px`);
  };
  syncReadingOffset();
  if ('ResizeObserver' in window) new ResizeObserver(syncReadingOffset).observe(index);
  let scheduled = false;
  let activeChapterLink;
  const updateChapter = () => {
    scheduled = false;
    const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBlockStart) || 0;
    // Later chapters can be nested inside earlier ones, as with recipes and cooking.
    let current;
    for (const { link, section } of chapters) {
      if (!section) continue;
      const margin = parseFloat(getComputedStyle(section).scrollMarginBlockStart) || 0;
      const edge = scrollPadding ? scrollPadding + margin + 1 : Math.max(index.offsetHeight, margin) + 1;
      const bounds = section.getBoundingClientRect();
      if (bounds.top <= edge && bounds.bottom > edge) current = link;
    }
    if (current !== activeChapterLink) {
      activeChapterLink?.removeAttribute('aria-current');
      activeChapterLink = current;
      activeChapterLink?.setAttribute('aria-current', 'location');
    }
  };
  const scheduleChapter = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateChapter);
  };
  window.addEventListener('scroll', scheduleChapter, { passive: true });
  window.addEventListener('resize', scheduleChapter);
  page.addEventListener('toggle', scheduleChapter, true);
  page.addEventListener('focusin', event => {
    const target = event.target.closest('.v2-plate-frame a, .v2-plate-frame button');
    if (!target) return;
    const bounds = target.getBoundingClientRect();
    const indexBottom = index.getBoundingClientRect().bottom;
    if (bounds.top < indexBottom && bounds.bottom > 0) {
      window.scrollBy({ top: bounds.top - indexBottom - 8, behavior: 'instant' });
    }
  });
  scheduleChapter();

  // Citations and older shared fragments also reach text inside closed details.
  const revealFragment = (fragment, scroll = false) => {
    let id;
    try { id = decodeURIComponent(fragment.slice(1)); } catch { return; }
    const target = id && document.getElementById(id);
    if (!target || !page.contains(target)) return;
    for (let node = target; node && page.contains(node); node = node.parentElement) {
      if (node.tagName === 'DETAILS') node.open = true;
    }
    // A shared link to one part lands on the plate, which carries the note beside or under it.
    const landing = target.matches('.anatomy-part') ? target.closest('.v2-hero') : target;
    if (scroll) requestAnimationFrame(() => landing.scrollIntoView({ block: 'start', behavior: 'instant' }));
  };
  page.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link) revealFragment(link.getAttribute('href'), location.hash === link.getAttribute('href'));
  });
  window.addEventListener('hashchange', () => revealFragment(location.hash, true));
  if (location.hash) document.fonts.ready.then(() => revealFragment(location.hash, true));

  const printButton = page.querySelector('#print-editorial');
  if (printButton) {
    printButton.hidden = false;
    printButton.addEventListener('click', () => window.print());
  }
  const year = page.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Print the whole reference text, then restore the reader's chosen state.
  let printState;
  window.addEventListener('beforeprint', () => {
    if (printState) return;
    printing = true;
    printState = [...page.querySelectorAll('details')].map(details => [details, details.open]);
    printState.forEach(([details]) => { details.open = true; });
  });
  window.addEventListener('afterprint', () => {
    printState?.forEach(([details, open]) => { details.open = open; });
    printState = undefined;
    // Toggle events arrive after this handler.
    setTimeout(() => { printing = false; });
  });
})();

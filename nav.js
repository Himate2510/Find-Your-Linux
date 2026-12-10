// Shared by every page: helpers and the navigation bar.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// On narrow screens the links scroll sideways, so keep the current one in view.
const here = $('.top nav [aria-current]');
if (here) { const n = here.parentElement; n.scrollLeft = here.offsetLeft - n.offsetLeft - (n.clientWidth - here.offsetWidth) / 2; }

// Run a DOM change inside a view transition where the browser has them.
function transition(change) {
  if (calm || !document.startViewTransition) { change(); return null; }
  const t = document.startViewTransition(change);
  t.ready.catch(() => {}); // a quicker second click skips the first one
  return t;
}

// The same, with the listed elements gliding to their new places.
function morph(items, change) {
  const root = document.documentElement;
  root.classList.add('morphing');
  items.forEach((el, i) => el.style.viewTransitionName = 'item-' + i);
  const done = () => {
    root.classList.remove('morphing');
    items.forEach(el => el.style.viewTransitionName = '');
  };
  const t = transition(change);
  if (t) t.finished.finally(done); else done();
}

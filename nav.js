// Shared by every page: helpers, the menu and the colour theme.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Narrow screens: the Menu button opens the line of stops.
const header = $('.top'), menu = $('#menu');
const openMenu = open => { header.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
menu.addEventListener('click', () => openMenu(!header.classList.contains('open')));
addEventListener('keydown', ev => { if (ev.key === 'Escape' && header.classList.contains('open')) { openMenu(false); menu.focus(); } });
addEventListener('pageshow', () => openMenu(false)); // after Back, start closed

// Colour theme: follows the system until the button is used.
const themeButton = $('#theme'), systemDark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (document.documentElement.dataset.theme || (systemDark.matches ? 'dark' : 'light')) === 'dark';
const label = () => themeButton.textContent = isDark() ? 'Light mode' : 'Dark mode';
themeButton.addEventListener('click', () => {
  const theme = isDark() ? 'light' : 'dark';
  transition(() => { document.documentElement.dataset.theme = theme; label(); });
  try { localStorage.setItem('theme', theme); } catch {}
});
systemDark.addEventListener('change', label);
addEventListener('pageshow', () => {
  try { const t = localStorage.getItem('theme'); if (t) document.documentElement.dataset.theme = t; } catch {}
  label();
});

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

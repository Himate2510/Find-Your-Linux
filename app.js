const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Distro filters
const cards = $$('.distro');
let family = 'all';
function filter() {
  const easy = $('#easy').checked, q = $('#q').value.trim().toLowerCase();
  let n = 0;
  cards.forEach(c => {
    const show = (family === 'all' || c.dataset.fam === family) && (!easy || c.dataset.level === '1') && (!q || c.textContent.toLowerCase().includes(q));
    c.hidden = !show; if (show) n++;
  });
  $('#count').textContent = n ? `Showing ${n} of ${cards.length} distros` : 'No distros match. Clear the search or choose All families.';
}
function setFamily(f) { family = f; $$('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); filter(); }
$$('[data-f]').forEach(b => b.addEventListener('click', () => setFamily(b.dataset.f)));
$('#easy').addEventListener('change', filter);
$('#q').addEventListener('input', filter);
filter();

// Jump from the tree or quiz to a distro card
function go(key) {
  $('#easy').checked = false; $('#q').value = ''; setFamily('all');
  const card = $('#d-' + key);
  card.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  card.focus({ preventScroll: true });
  card.classList.add('flash'); setTimeout(() => card.classList.remove('flash'), 2500);
}
document.addEventListener('click', ev => { const b = ev.target.closest('[data-go]'); if (b) go(b.dataset.go); });

// Screenshot viewer
const zoom = $('#zoom');
$$('.shot').forEach(b => b.addEventListener('click', () => {
  $('img', zoom).src = b.dataset.full; $('img', zoom).alt = b.dataset.cap; $('p', zoom).textContent = b.dataset.cap;
  zoom.showModal();
}));
$('#zoom-close').addEventListener('click', () => zoom.close());
zoom.addEventListener('click', ev => { if (ev.target === zoom) zoom.close(); });

// Quiz
const quiz = $('#quiz');
function answer() {
  const picks = recommend(Object.fromEntries(new FormData(quiz)));
  $('#result').innerHTML = picks.map((p, i) => `<article class="pick${i ? '' : ' first'}">
    <img src="img/${p.key}-sm.webp" alt="" width="640" height="360">
    <div><h3>${i ? 'Also consider ' : 'Best match: '}${p.name}</h3><p>${$(`#d-${p.key} .tags + p`).textContent}</p><ul>${p.why.map(w => `<li>${w}</li>`).join('')}</ul>
    <button type="button" data-go="${p.key}">Read about ${p.name}</button></div></article>`).join('');
}
quiz.addEventListener('change', answer);
quiz.addEventListener('submit', ev => ev.preventDefault());
answer();

// Package manager commands
const PM = {
  apt: ['sudo apt update && sudo apt upgrade', 'apt search vlc', 'sudo apt install vlc', 'sudo apt remove vlc'],
  dnf: ['sudo dnf upgrade', 'dnf search vlc', 'sudo dnf install vlc', 'sudo dnf remove vlc'],
  pacman: ['sudo pacman -Syu', 'pacman -Ss vlc', 'sudo pacman -S vlc', 'sudo pacman -Rs vlc'],
  zypper: ['sudo zypper refresh && sudo zypper update', 'zypper search vlc', 'sudo zypper install vlc', 'sudo zypper remove vlc'],
  apk: ['apk update && apk upgrade', 'apk search vlc', 'apk add vlc', 'apk del vlc'],
};
const TASKS = ['Update everything', 'Search for a program', 'Install a program (VLC media player)', 'Remove it'];
function commands(pm) {
  $$('[data-pm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pm === pm));
  const extra = pm === 'zypper' ? ' On Tumbleweed, update with sudo zypper dup.' : pm === 'apk' ? ' Run these as root.' : '';
  $('#cmds').innerHTML = TASKS.map((t, i) => `<dt>${t}</dt><dd><code>${PM[pm][i].replace(/&/g, '&amp;')}</code><button type="button">Copy</button></dd>`).join('') + (extra ? `<dt>${extra}</dt>` : '');
}
$$('[data-pm]').forEach(b => b.addEventListener('click', () => commands(b.dataset.pm)));
$('#cmds').addEventListener('click', async ev => {
  const b = ev.target.closest('button'); if (!b) return;
  try { await navigator.clipboard.writeText(b.previousElementSibling.textContent); b.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren(b.previousElementSibling); b.textContent = 'Press Ctrl+C'; }
  setTimeout(() => b.textContent = 'Copy', 2000);
});
commands('apt');

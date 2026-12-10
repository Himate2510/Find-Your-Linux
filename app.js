// Each block runs only on the page that has its elements.

// Distro filters and deep links
const cards = $$('.distro');
if (cards.length) {
  let family = 'all';
  const apply = () => {
    const easy = $('#easy').checked, q = $('#q').value.trim().toLowerCase();
    let n = 0;
    cards.forEach(c => {
      const show = (family === 'all' || c.dataset.fam === family) && (!easy || c.dataset.level === '1') && (!q || c.textContent.toLowerCase().includes(q));
      c.hidden = !show; if (show) n++;
    });
    $('#count').textContent = n ? `Showing ${n} of ${cards.length} distros` : 'No distros match. Clear the search or choose All families.';
  };
  const setFamily = f => { family = f; $$('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); apply(); };
  $$('[data-f]').forEach(b => b.addEventListener('click', () => morph(cards, () => setFamily(b.dataset.f))));
  $('#easy').addEventListener('change', () => morph(cards, apply));
  $('#q').addEventListener('input', apply);
  apply();

  // distros.html#d-mint lands on that card
  const arrive = () => {
    const card = location.hash.startsWith('#d-') && document.getElementById(location.hash.slice(1));
    if (!card) return;
    $('#easy').checked = false; $('#q').value = ''; setFamily('all');
    card.scrollIntoView({ block: 'start' });
    card.focus({ preventScroll: true });
    card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
  };
  addEventListener('hashchange', arrive);
  addEventListener('load', arrive);
}

// Screenshot viewer
const zoom = $('#zoom');
if (zoom) {
  $$('.shot').forEach(b => b.addEventListener('click', () => {
    $('img', zoom).src = b.dataset.full; $('img', zoom).alt = b.dataset.cap; $('p', zoom).textContent = b.dataset.cap;
    zoom.showModal();
  }));
  $('#zoom-close').addEventListener('click', () => zoom.close());
  zoom.addEventListener('click', ev => { if (ev.target === zoom) zoom.close(); });
}

// Distro finder
const finder = $('#quiz');
if (finder) {
  const answer = () => {
    const picks = recommend(Object.fromEntries(new FormData(finder)));
    $('#result').innerHTML = picks.map((p, i) => `<article class="pick${i ? '' : ' first'}" style="view-transition-name:pick-${p.key}">
      <img src="img/${p.key}-sm.webp" alt="" width="640" height="360">
      <div><h2>${i ? 'Also consider ' : 'Best match: '}${p.name}</h2><p>${DISTROS[p.key]}</p><ul>${p.why.map(w => `<li>${w}</li>`).join('')}</ul>
      <a class="btn" href="distros.html#d-${p.key}">Read about ${p.name}</a></div></article>`).join('');
  };
  finder.addEventListener('change', () => transition(answer));
  finder.addEventListener('submit', ev => ev.preventDefault());
  answer();
}

// Apps that do not run on Linux
const apps = $$('.app');
if (apps.length) {
  let cat = 'all';
  const tags = new Set();
  const apply = () => {
    const q = $('#aq').value.trim().toLowerCase();
    let n = 0;
    apps.forEach(a => {
      // An alternative stays when it has every selected tag.
      let left = 0;
      $$('li', a).forEach(li => { const ok = [...tags].every(t => li.dataset.tags.split(' ').includes(t)); li.hidden = !ok; if (ok) left++; });
      const show = left && (cat === 'all' || a.dataset.cat === cat) && (!q || a.textContent.toLowerCase().includes(q));
      a.hidden = !show; if (show) n++;
    });
    $('#acount').textContent = n ? `Showing ${n} of ${apps.length} apps` : 'Nothing matches. Remove a tag or clear the search.';
  };
  $$('[data-cat][type=button]').forEach(b => b.addEventListener('click', () => morph(apps, () => {
    cat = b.dataset.cat; $$('button[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === b)); apply();
  })));
  $$('[data-tag]').forEach(b => b.addEventListener('click', () => morph(apps, () => {
    const t = b.dataset.tag; tags.has(t) ? tags.delete(t) : tags.add(t);
    b.setAttribute('aria-pressed', tags.has(t)); apply();
  })));
  $('#aq').addEventListener('input', apply);
  apply();
}

// Install page: memory buttons and installer tabs
const rows = $$('.req tbody tr');
if (rows.length) {
  const pick = has => {
    $$('[data-ram]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.ram === has));
    let n = 0;
    rows.forEach(r => { const ok = +r.dataset.need <= has; r.classList.toggle('over', !ok); if (ok) n++; });
    $('#rcount').textContent = has === 999 ? `${rows.length} distros` : `${n} of ${rows.length} distros meet their memory figure. The rest are faded.`;
  };
  $$('[data-ram]').forEach(b => b.addEventListener('click', () => pick(+b.dataset.ram)));
  pick(999);
}
const panels = $$('.inst');
if (panels.length) {
  const show = key => {
    $$('[data-inst]').forEach(b => b.setAttribute('aria-pressed', b.dataset.inst === key));
    panels.forEach(x => x.hidden = x.dataset.panel !== key);
  };
  $$('[data-inst]').forEach(b => b.addEventListener('click', () => transition(() => show(b.dataset.inst))));
  show('ubuntu');
}

// Package manager commands
if ($('#cmds')) {
  const PM = {
    apt: ['sudo apt update && sudo apt upgrade', 'apt search vlc', 'sudo apt install vlc', 'sudo apt remove vlc'],
    dnf: ['sudo dnf upgrade', 'dnf search vlc', 'sudo dnf install vlc', 'sudo dnf remove vlc'],
    pacman: ['sudo pacman -Syu', 'pacman -Ss vlc', 'sudo pacman -S vlc', 'sudo pacman -Rs vlc'],
    zypper: ['sudo zypper refresh && sudo zypper update', 'zypper search vlc', 'sudo zypper install vlc', 'sudo zypper remove vlc'],
    apk: ['apk update && apk upgrade', 'apk search vlc', 'apk add vlc', 'apk del vlc'],
  };
  const TASKS = ['Update everything', 'Search for a program', 'Install a program (VLC media player)', 'Remove it'];
  const commands = pm => {
    $$('[data-pm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pm === pm));
    const extra = pm === 'zypper' ? ' On Tumbleweed, update with sudo zypper dup.' : pm === 'apk' ? ' Run these as root.' : '';
    $('#cmds').innerHTML = TASKS.map((t, i) => `<dt>${t}</dt><dd><code style="--i:${i}">${PM[pm][i].replace(/&/g, '&amp;')}</code><button type="button">Copy</button></dd>`).join('') + (extra ? `<dt>${extra}</dt>` : '');
  };
  $$('[data-pm]').forEach(b => b.addEventListener('click', () => commands(b.dataset.pm)));
  $('#cmds').addEventListener('click', async ev => {
    const b = ev.target.closest('button'); if (!b) return;
    try { await navigator.clipboard.writeText(b.previousElementSibling.textContent); b.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren(b.previousElementSibling); b.textContent = 'Press Ctrl+C'; }
    setTimeout(() => b.textContent = 'Copy', 2000);
  });
  commands('apt');
}

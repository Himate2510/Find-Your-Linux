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

  // Family name and line colour, in the order used by every table below.
  const FAMILIES = [
    ['Debian, Ubuntu, Mint', 'deb'], ['Fedora, Rocky', 'rh'], ['Arch family', 'arch'], ['openSUSE', 'suse'],
    ['Alpine', 'ind'], ['Gentoo', 'ind'], ['NixOS', 'ind'],
  ];
  // Each job: one [command, difference] pair per family. No command means the family has no such tool.
  const JOBS = [
    ['Update everything', [
      ['sudo apt update && sudo apt upgrade', 'Two steps: refresh the lists, then upgrade.'],
      ['sudo dnf upgrade', 'One step: dnf refreshes its lists by itself.'],
      ['sudo pacman -Syu', 'Rolling. Always upgrade everything, never just one package.'],
      ['sudo zypper dup', 'This is for Tumbleweed. On Leap use sudo zypper update.'],
      ['apk -U upgrade', 'Run as root. -U refreshes the lists first.'],
      ['sudo emerge --sync && sudo emerge -avuDN @world', 'May compile from source, so it can take hours.'],
      ['sudo nixos-rebuild switch --upgrade', 'Rebuilds the whole system as a new version.'],
    ]],
    ['Remove a program', [
      ['sudo apt purge vlc', 'purge also deletes system settings. remove keeps them.'],
      ['sudo dnf remove vlc', 'Dependencies nothing else needs go with it.'],
      ['sudo pacman -Rns vlc', 'n skips settings backups, s removes unused dependencies.'],
      ['sudo zypper remove --clean-deps vlc', 'Without --clean-deps the dependencies stay.'],
      ['apk del vlc', 'Dependencies nothing else needs go with it.'],
      ['sudo emerge --ask --depclean media-video/vlc', 'depclean refuses if something still needs it.'],
      ['', 'Delete it from configuration.nix, then run sudo nixos-rebuild switch.'],
    ]],
    ['Find which package owns a file', [
      ['dpkg -S /usr/bin/env', 'dpkg is the tool underneath apt.'],
      ['rpm -qf /usr/bin/env', 'rpm is the tool underneath dnf.'],
      ['pacman -Qo /usr/bin/env', 'Q asks about installed packages.'],
      ['rpm -qf /usr/bin/env', 'openSUSE uses rpm too.'],
      ['apk info --who-owns /usr/bin/env', 'Built into apk.'],
      ['equery belongs /usr/bin/env', 'equery comes from the gentoolkit package.'],
      ['readlink -f /usr/bin/env', 'The folder name under /nix/store names the package.'],
    ]],
    ['Install the build tools', [
      ['sudo apt install build-essential', 'A package that pulls in the compiler and make.'],
      ['sudo dnf group install development-tools', 'A package group. On Rocky it is "Development Tools".'],
      ['sudo pacman -S --needed base-devel', '--needed skips what you already have.'],
      ['sudo zypper install -t pattern devel_basis', 'openSUSE calls its groups patterns.'],
      ['apk add build-base', 'Alpine uses the musl C library, not glibc.'],
      ['', 'Already there: Gentoo needs a compiler to install anything.'],
      ['nix-shell -p gcc gnumake', 'Opens a temporary shell. Nothing is installed for good.'],
    ]],
    ['Undo a bad update', [
      ['apt history-list', 'Only newer apt, such as on Ubuntu 26.04. Then apt history-undo with the number.'],
      ['sudo dnf history undo last', 'Reverses the last change, if the old packages are still available.'],
      ['ls /var/cache/pacman/pkg/', 'No undo. Reinstall the older file with sudo pacman -U.'],
      ['sudo snapper rollback', 'Start a snapshot from the boot menu first, then make it permanent.'],
      ['', 'No undo. Keep backups.'],
      ['', 'No undo. Install an older version while it is still offered.'],
      ['sudo nixos-rebuild switch --rollback', 'Every version is kept and also listed in the boot menu.'],
    ]],
    ['Start a service at boot', [
      ['sudo systemctl enable --now ssh', 'Debian calls the service ssh.'],
      ['sudo systemctl enable --now sshd', 'Same tool, but the service is called sshd.'],
      ['sudo systemctl enable --now sshd', 'Services stay off until you turn them on.'],
      ['sudo systemctl enable --now sshd', 'You may also need to open the firewall.'],
      ['rc-update add sshd && rc-service sshd start', 'Alpine uses OpenRC instead of systemd.'],
      ['sudo rc-update add sshd default', 'With OpenRC. Systemd installs use systemctl.'],
      ['', 'Set services.openssh.enable = true; in configuration.nix, then rebuild.'],
    ]],
  ];
  // Per family: what sets it apart, then [what it does, command].
  const ONLY = [
    ['Packages are .deb files. Releases are fixed, and Ubuntu adds PPAs for extra software.', [
      ['Install a .deb file you downloaded', 'sudo apt install ./app.deb'],
      ['Upgrade even if packages must be swapped out', 'sudo apt full-upgrade'],
      ['Clear out leftover dependencies', 'sudo apt autoremove'],
      ['Keep a package at its current version', 'sudo apt-mark hold vlc'],
      ['Add a PPA (Ubuntu and Mint only)', 'sudo add-apt-repository ppa:name/ppa'],
    ]],
    ['Packages are .rpm files. Fedora moves fast; Rocky follows Red Hat and changes slowly.', [
      ['See which package provides a command', 'dnf provides ifconfig'],
      ['Add a community repository (Fedora)', 'sudo dnf copr enable user/project'],
      ['Add the extra EPEL repository (Rocky)', 'sudo dnf install epel-release'],
      ['See past installs and updates', 'dnf history list'],
      ['Fetch a new Fedora release (replace 45 with the one you want)', 'sudo dnf system-upgrade download --releasever=45'],
    ]],
    ['One rolling system, no release upgrades. The AUR holds community build recipes.', [
      ['List dependencies nothing needs any more', 'pacman -Qdt'],
      ['Show details of an installed package', 'pacman -Qi vlc'],
      ['Install a package file', 'sudo pacman -U ./file.pkg.tar.zst'],
      ['Get an AUR helper (read the PKGBUILD first)', 'git clone https://aur.archlinux.org/yay.git'],
      ['Build and install it, from inside that folder', 'makepkg -si'],
    ]],
    ['Uses .rpm like Fedora, but with its own tool, and snapshots on the default setup.', [
      ['See which package provides a file', 'zypper what-provides /usr/bin/env'],
      ['Stop a package from changing', 'sudo zypper addlock vlc'],
      ['List your snapshots', 'sudo snapper list'],
      ['Install the extra media codecs helper', 'sudo zypper install opi && opi codecs'],
    ]],
    ['Tiny, with no sudo set up by default. Commands here are run as root.', [
      ['Choose download mirrors and repositories', 'setup-apkrepos'],
      ['List installed packages', 'apk info'],
      ['Save changes when running from memory', 'lbu commit'],
      ['Show services and when they start', 'rc-update show'],
    ]],
    ['Software is usually built from source, with USE flags choosing the features.', [
      ['Preview an install and its USE flags', 'emerge -pv media-video/vlc'],
      ['Remove dependencies nothing needs (check the list)', 'sudo emerge --ask --depclean'],
      ['Merge updated configuration files', 'sudo dispatch-conf'],
      ['Read important notices before updating', 'eselect news read'],
    ]],
    ['You describe the system in /etc/nixos/configuration.nix, and the tools build it.', [
      ['Edit the system description', 'sudo nano /etc/nixos/configuration.nix'],
      ['Apply your changes', 'sudo nixos-rebuild switch'],
      ['Try a program without installing it', 'nix-shell -p vlc'],
      ['Delete old versions to free space', 'sudo nix-collect-garbage -d'],
    ]],
  ];

  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const row = (cmd, i) => `<dd><code style="--i:${i}">${esc(cmd)}</code><button type="button">Copy</button></dd>`;
  const commands = pm => {
    $$('[data-pm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pm === pm));
    const extra = pm === 'zypper' ? ' On Tumbleweed, update with sudo zypper dup.' : pm === 'apk' ? ' Run these as root.' : '';
    $('#cmds').innerHTML = TASKS.map((t, i) => `<dt>${t}</dt>${row(PM[pm][i], i)}`).join('') + (extra ? `<dt>${extra}</dt>` : '');
  };
  const byTask = n => {
    $$('[data-job]').forEach(b => b.setAttribute('aria-pressed', b.dataset.job == n));
    $('#bytask').innerHTML = JOBS[n][1].map(([cmd, note], i) =>
      `<dt class="f-${FAMILIES[i][1]}"><b>${FAMILIES[i][0]}</b> ${esc(note)}</dt>${cmd ? row(cmd, i) : '<dd></dd>'}`).join('');
  };
  $('#jobs').innerHTML = JOBS.map(([name], n) => `<button type="button" data-job="${n}">${name}</button>`).join('');
  $('#byfamily').innerHTML = ONLY.map(([about, list], f) => `<h3 class="fam f-${FAMILIES[f][1]}">${FAMILIES[f][0]}</h3><p>${about}</p>
    <dl class="cmds">${list.map(([what, cmd], i) => `<dt>${what}</dt>${row(cmd, i)}`).join('')}</dl>`).join('');
  $$('[data-pm]').forEach(b => b.addEventListener('click', () => commands(b.dataset.pm)));
  $$('[data-job]').forEach(b => b.addEventListener('click', () => byTask(+b.dataset.job)));
  $('main').addEventListener('click', async ev => {
    const b = ev.target.closest('.cmds button'); if (!b) return;
    try { await navigator.clipboard.writeText(b.previousElementSibling.textContent); b.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren(b.previousElementSibling); b.textContent = 'Press Ctrl+C'; }
    setTimeout(() => b.textContent = 'Copy', 2000);
  });
  commands('apt');
  byTask(0);
}

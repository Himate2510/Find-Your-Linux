// Knowledge quiz: question, choices (first is correct), reason, page to revisit.
const QUESTIONS = [
  ['Strictly speaking, what is Linux?', ['A kernel', 'A desktop environment', 'A web browser', 'A company'], 'Linux is the kernel, the program that manages the hardware. A distro bundles it with everything else.', 'index'],
  ['Who started Linux in 1991?', ['Linus Torvalds', 'Richard Stallman', 'Ian Murdock', 'Bill Gates'], 'Linus Torvalds began it as a student in Helsinki and still leads kernel development.', 'index'],
  ['Which family does Linux Mint belong to?', ['Debian', 'Arch', 'Red Hat', 'SUSE'], 'Mint is based on Ubuntu LTS, which is based on Debian.', 'families'],
  ['Which package manager does Fedora use?', ['dnf', 'apt', 'pacman', 'apk'], 'Fedora installs .rpm packages with dnf.', 'commands'],
  ['What does a rolling release mean?', ['Small updates all the time, with no big version upgrade', 'A new version every ten years', 'Updates that undo themselves', 'A distro that only runs from USB'], 'Rolling distros keep moving, so there is no separate version to upgrade to.', 'families'],
  ['Which of these is a rolling distro?', ['Arch Linux', 'Rocky Linux', 'Linux Mint', 'Ubuntu LTS'], 'Arch updates continuously. The others use fixed releases.', 'distros'],
  ['What decides how your Linux system looks and behaves on screen?', ['The desktop environment', 'The kernel', 'The package manager', 'The file system'], 'GNOME, KDE Plasma, Cinnamon and Xfce are desktop environments, and most distros offer several.', 'desktops'],
  ['What does sudo do?', ['Runs a command as the administrator', 'Shuts the computer down', 'Searches for files', 'Shows the manual'], 'Read a command before you give it administrator rights.', 'commands'],
  ['Which command updates everything on Arch?', ['sudo pacman -Syu', 'sudo apt upgrade', 'sudo dnf upgrade', 'apk update'], 'pacman -Syu refreshes the package lists and upgrades the system.', 'commands'],
  ['What should you do first, before installing Linux?', ['Back up your files', 'Delete Windows', 'Buy a new disk', 'Turn off the Wi-Fi'], 'Installing can erase a disk, so copy anything important elsewhere.', 'install'],
  ['What is a live USB?', ['A stick that runs the system without installing it', 'A USB charger', 'A backup of your photos', 'A paid licence key'], 'It lets you test Wi-Fi, sound and graphics before changing your computer.', 'install'],
  ['Which of these has no Linux version?', ['Adobe Photoshop', 'GIMP', 'Blender', 'LibreOffice'], 'Adobe does not make Photoshop for Linux. The Apps page lists alternatives.', 'apps'],
  ['Why can some online games not run on Linux?', ['Their anti-cheat software does not support it', 'Linux has no graphics drivers', 'Games are illegal on Linux', 'Linux cannot use a mouse'], 'Valorant and League of Legends, for example, are blocked by their anti-cheat.', 'apps'],
];
const TOTAL = 10;
const stage = $('#stage'), bar = $('#bar');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
let round, at, score, missed;

function start() { round = shuffle(QUESTIONS).slice(0, TOTAL); at = 0; score = 0; missed = []; ask(false); }

function ask(focus = true) {
  const [q, choices, why, page] = round[at];
  bar.style.width = at / TOTAL * 100 + '%';
  const card = el('div', '', 'qcard');
  const h = el('h2', q); h.tabIndex = -1;
  const list = el('div', '', 'choices');
  const feedback = el('p', '', 'feedback'); feedback.setAttribute('role', 'status');
  const next = el('button', at === TOTAL - 1 ? 'See your score' : 'Next question', 'btn'); next.type = 'button'; next.hidden = true;
  shuffle(choices).forEach((c, i) => {
    const b = el('button', c, 'choice'); b.type = 'button'; b.style.setProperty('--i', i);
    b.addEventListener('click', () => {
      const right = c === choices[0];
      $$('.choice', list).forEach(x => { x.setAttribute('aria-disabled', 'true'); if (x.textContent === choices[0]) x.classList.add('right'); });
      if (!right) b.classList.add('wrong');
      if (right) score++; else missed.push([q, choices[0], page]);
      feedback.textContent = (right ? 'Correct. ' : `Not quite, it is "${choices[0]}". `) + why;
      bar.style.width = (at + 1) / TOTAL * 100 + '%';
      next.hidden = false; next.focus();
    });
    list.append(b);
  });
  list.addEventListener('click', ev => { if (ev.target.getAttribute('aria-disabled')) ev.stopImmediatePropagation(); }, true);
  next.addEventListener('click', () => { at++; at < TOTAL ? ask() : finish(); });
  card.append(el('p', `Question ${at + 1} of ${TOTAL}`, 'count'), h, list, feedback, next);
  stage.replaceChildren(card);
  if (focus) h.focus();
}

function finish() {
  const card = el('div', '', 'qcard result-card');
  const ring = el('div', '', 'ring'); const num = el('span', calm ? `${score}/${TOTAL}` : `0/${TOTAL}`); ring.append(num);
  ring.style.setProperty('--score', score / TOTAL * 100);
  const h = el('h2', score === TOTAL ? 'Full marks' : score >= 7 ? 'Nicely done' : 'Worth another read'); h.tabIndex = -1;
  card.append(ring, h, el('p', `You answered ${score} of ${TOTAL} correctly.`));
  if (missed.length) {
    const ul = el('ul');
    missed.forEach(([q, a, page]) => { const li = el('li', `${q} ${a}. `); const link = el('a', 'Read about it'); link.href = page + '.html'; li.append(link); ul.append(li); });
    card.append(el('h3', 'What you missed'), ul);
  }
  const again = el('button', 'Try again', 'btn'); again.type = 'button'; again.addEventListener('click', start);
  card.append(again);
  stage.replaceChildren(card);
  h.focus();
  if (!calm && score) {
    const t0 = performance.now();
    const tick = t => { const k = Math.max(0, Math.min(1, (t - t0) / 900)); num.textContent = `${Math.round(score * k)}/${TOTAL}`; if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
}
start();

// Scores each distro against the four quiz answers. Pure function, no DOM.
function recommend(a) {
  const R = {};
  const add = (k, n, why) => { (R[k] ||= { score: 0, why: [] }); R[k].score += n; if (why) R[k].why.push(why); };
  const base = { mint:'Linux Mint', ubuntu:'Ubuntu', popos:'Pop!_OS', zorin:'Zorin OS', elementary:'elementary OS', debian:'Debian', mx:'MX Linux', fedora:'Fedora', rocky:'Rocky Linux', arch:'Arch Linux', endeavour:'EndeavourOS', manjaro:'Manjaro', cachyos:'CachyOS', opensuse:'openSUSE', gentoo:'Gentoo', nixos:'NixOS', alpine:'Alpine Linux' };
  const level = { mint:1, ubuntu:1, popos:1, zorin:1, elementary:1, debian:2, mx:1, fedora:1, rocky:2, arch:3, endeavour:2, manjaro:2, cachyos:2, opensuse:2, gentoo:3, nixos:3, alpine:3 };
  const each = (list, n, why) => list.forEach(k => add(k, n, why));
  Object.keys(base).forEach(k => add(k, 0));
  const max = { new:1, some:2, lots:3 }[a.exp];
  Object.keys(base).forEach(k => { if (level[k] > max) add(k, a.goal === 'server' ? -3 : -20); });
  if (a.exp === 'new') each(['mint','ubuntu','zorin'], 3, 'Gentle for a first-time user, with plenty of help online');
  if (a.exp === 'some') each(['fedora','endeavour','debian','opensuse'], 2, 'Rewards a bit of experience');
  if (a.exp === 'lots') each(['arch','nixos','gentoo'], 3, 'Gives you control over how the system is built');
  if (a.goal === 'easy') each(['mint','ubuntu','zorin','popos'], 4, 'Works well straight after installing');
  if (a.goal === 'new') { each(['fedora','cachyos'], 5, 'Ships recent software and graphics drivers'); each(['endeavour','manjaro','arch'], 4, 'Rolling updates keep software current'); each(['popos'], 2, 'Convenient setup for gaming and development'); }
  if (a.goal === 'stable') { each(['debian'], 6, 'Known for changing very little between releases'); each(['mint','rocky'], 4, 'Long support and few surprises'); each(['ubuntu','mx'], 3, 'Offers a long-lived, steady base'); }
  if (a.goal === 'learn') { each(['arch'], 6, 'Building it teaches how the parts fit'); each(['gentoo','nixos'], 4, 'Makes you understand your system'); each(['endeavour','fedora'], 3, 'A good place to explore the terminal'); each(['mint','ubuntu'], 1, 'A safe base to learn on'); }
  if (a.goal === 'server') { each(['debian','ubuntu'], 6, 'A very common choice for servers'); each(['rocky'], 6, 'Teaches the Red Hat way used in many companies'); each(['alpine'], 4, 'Very small footprint'); each(['mint','zorin','popos','elementary','cachyos','manjaro'], -6); }
  if (a.pc === 'old') { each(['mx'], 6, 'Light enough for older hardware'); each(['mint'], 3, 'Has a lighter Xfce edition'); each(['debian','alpine'], 3, 'Can be installed very lean'); each(['popos','elementary','zorin','cachyos'], -3); }
  if (a.pc === 'nvidia') { each(['popos'], 5, 'Offers an installer image with NVIDIA drivers'); each(['mint','ubuntu'], 2, 'Has a graphical driver installer'); each(['cachyos'], 3, 'Detects graphics hardware during setup'); }
  if (a.look === 'win') each(['mint','zorin'], 3, 'Taskbar and start menu feel familiar');
  if (a.look === 'mac') each(['elementary'], 6, 'A dock and top bar, much like macOS');
  return Object.entries(R).map(([key, v]) => ({ key, name: base[key], score: v.score, why: v.why }))
    .sort((x, y) => y.score - x.score).slice(0, 3);
}
if (typeof module !== 'undefined') module.exports = recommend;

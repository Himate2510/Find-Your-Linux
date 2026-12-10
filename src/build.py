"""Builds the pages. Run from anywhere: python3 src/build.py"""
import json, re, html, pathlib
from apps import APPS, CATS
from requirements import REQ

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent
meta = json.loads((SRC / 'meta.json').read_text())
e = html.escape

FAM = {'deb': 'Debian', 'rh': 'Red Hat', 'arch': 'Arch', 'suse': 'SUSE', 'ind': 'Independent'}
LEVEL = {1: 'Beginner friendly', 2: 'Some experience helps', 3: 'For enthusiasts'}

# key, name, family, level, based on, updates, packages, desktop, summary, good for, watch out, url, caption
D = [
 ('mint','Linux Mint','deb',1,'Ubuntu LTS (a Debian edition, LMDE, also exists)','Fixed releases, long support','apt','Cinnamon','A calm, familiar desktop with a taskbar and start menu. Most things work right after installing.','Your first Linux, and anyone coming from Windows.','Very new hardware can need a newer kernel.','https://linuxmint.com','Linux Mint 22.3 with the Cinnamon desktop'),
 ('ubuntu','Ubuntu','deb',1,'Debian','Every 6 months, with a long-term (LTS) release every 2 years','apt and snap','GNOME','The best-known desktop distro. Companies that support Linux usually test on it, and most online guides assume it.','Beginners, students, developers and servers.','It pushes Snap packages, which some people dislike.','https://ubuntu.com/download','Ubuntu 26.04 LTS'),
 ('popos','Pop!_OS','deb',1,'Ubuntu LTS','Fixed releases','apt and Flatpak','COSMIC','Made by the computer maker System76. It has strong window tiling and a download made for NVIDIA graphics.','Developers and people with NVIDIA cards.','COSMIC is a young desktop and still maturing.','https://system76.com/pop','Pop!_OS 24.04 LTS'),
 ('zorin','Zorin OS','deb',1,'Ubuntu LTS','Fixed releases','apt and Flatpak','Customised GNOME and Xfce','Designed to feel comfortable to Windows users, with layouts you can switch in a few clicks.','Moving a family PC away from Windows.','It follows Ubuntu LTS, so apps from its main repositories are older.','https://zorin.com/os','Zorin OS 17.3'),
 ('elementary','elementary OS','deb',1,'Ubuntu LTS','Fixed releases','apt and Flatpak','Pantheon','A tidy, consistent design with a dock at the bottom, much like macOS.','People who like a simple Mac-style layout.','Fewer settings to tweak than most desktops.','https://elementary.io','elementary OS 8'),
 ('debian','Debian','deb',2,'Independent, started in 1993','A stable release about every 2 years','apt','Your choice at install','Run entirely by volunteers and famous for being dependable. Ubuntu and many others are built on it.','Servers and machines that should simply keep working.','Software in the stable release is deliberately older.','https://www.debian.org','Debian 13 with GNOME'),
 ('mx','MX Linux','deb',1,'Debian stable','Fixed releases','apt','Xfce (also KDE and Fluxbox)','Light on memory and comes with its own handy set of maintenance tools.','Reviving an older laptop.','It looks more practical than polished.','https://mxlinux.org','MX Linux 21, an earlier release'),
 ('kali','Kali Linux','deb',3,'Debian testing','Rolling','apt','Xfce','A toolbox for security professionals, with hundreds of testing programs ready to use.','Learning and practising authorised security testing.','Not meant as an everyday desktop or a first distro.','https://www.kali.org','Kali Linux 2021.2, an earlier release'),
 ('fedora','Fedora','rh',1,'Independent, sponsored by Red Hat','Every 6 months, each supported for about 13 months','dnf','GNOME (KDE edition too)','Brings new Linux technology early while staying polished. It feeds into Red Hat Enterprise Linux.','Developers and anyone who wants recent software.','You upgrade often, and some media codecs need an extra repository.','https://fedoraproject.org','Fedora Workstation 42'),
 ('rocky','Rocky Linux','rh',2,'Red Hat Enterprise Linux','Major releases every few years, long support','dnf','GNOME','A free rebuild that aims to be compatible with Red Hat Enterprise Linux. AlmaLinux fills a similar role.','Servers and learning job-ready administration.','Built for stability, so the desktop feels conservative.','https://rockylinux.org','Rocky Linux 10'),
 ('arch','Arch Linux','arch',3,'Independent, started in 2002','Rolling','pacman','None until you add one','You start from a minimal system and choose every part yourself. Its wiki is excellent, even if you use another distro.','Learning how Linux fits together.','You maintain it. Read the news before big updates.','https://archlinux.org','Arch Linux with KDE Plasma'),
 ('endeavour','EndeavourOS','arch',2,'Arch','Rolling','pacman','KDE Plasma and others','Close to plain Arch, with a friendly installer and a helpful community.','Wanting Arch without building it by hand.','You still need to be comfortable in a terminal.','https://endeavouros.com','EndeavourOS Titan'),
 ('manjaro','Manjaro','arch',2,'Arch','Rolling, with updates held back briefly for testing','pacman','Xfce, KDE or GNOME','An Arch-based system with graphical tools for drivers and kernels.','Rolling updates with more hand-holding.','The delay can clash with community (AUR) packages.','https://manjaro.org','Manjaro with Xfce'),
 ('cachyos','CachyOS','arch',2,'Arch','Rolling','pacman','KDE Plasma, GNOME and others','Arch tuned for speed, with optimised packages and kernels. Popular with people who play games.','Gaming and getting the most from newer hardware.','Moves quickly, so expect to troubleshoot sometimes.','https://cachyos.org','CachyOS, GNOME edition'),
 ('opensuse','openSUSE','suse',2,'Independent, linked to SUSE','Leap is fixed. Tumbleweed is rolling.','zypper','KDE Plasma, GNOME and others','Two flavours of one system, with automatic snapshots on its default setup so you can undo a bad update.','Anyone who wants a safety net with KDE.','A smaller community means fewer guides.','https://www.opensuse.org','openSUSE with KDE Plasma 6'),
 ('gentoo','Gentoo','ind',3,'Independent','Rolling','Portage (emerge)','Your choice','You can compile your software from source and decide which features it includes. Ready-made binary packages exist too.','Deep control and learning how software is built.','Installing and compiling takes real time.','https://www.gentoo.org','Gentoo live system with KDE Plasma'),
 ('nixos','NixOS','ind',3,'Independent','Releases twice a year, or a rolling unstable channel','Nix','GNOME, KDE and others','You describe the whole system in configuration files. If a change breaks something, boot the previous version.','Reproducible setups across several machines.','It works differently from other distros, including the guides.','https://nixos.org','NixOS 21.11 with GNOME, an earlier release'),
 ('alpine','Alpine Linux','ind',3,'Independent','Releases twice a year','apk','None by default','Tiny and security-minded. You will often meet it inside software containers.','Containers, routers and small servers.','It uses musl instead of glibc, so some programs will not run unchanged.','https://alpinelinux.org','Alpine Linux 3.19 with Xfce'),
]
NAME = {d[0]: d[1] for d in D}

def node(k, children=''):
    return f'<li><a class="node" href="distros.html#d-{k}"><b>{e(NAME[k])}</b></a>{children}</li>'
def ul(*items):
    return '<ul>' + ''.join(items) + '</ul>'

tree = {
 'deb': ul(node('debian', ul(node('ubuntu', ul(node('mint'), node('popos'), node('zorin'), node('elementary'))), node('mx'), node('kali')))),
 'rh': ul(node('fedora', ul('<li><span class="node ghost"><b>Red Hat Enterprise Linux</b></span>' + ul(node('rocky')) + '</li>'))),
 'arch': ul(node('arch', ul(node('endeavour'), node('manjaro'), node('cachyos')))),
 'suse': ul(node('opensuse')),
 'ind': ul(node('gentoo'), node('nixos'), node('alpine')),
}
TREE = ''.join(f'<div class="branch f-{k}"><h3><span>{e(FAM[k])}</span></h3>{tree[k]}</div>' for k in FAM)

def stagger(markup):
    out, depth = '', 0
    for part in re.split(r'(<ul>|</ul>|<li>)', markup):
        depth += {'<ul>': 1, '</ul>': -1}.get(part, 0)
        out += f'<li style="--depth:{depth}">' if part == '<li>' else part
    return out
TREE = stagger(TREE)

def card(d):
    k,name,fam,level,base,upd,pkg,desk,summ,good,watch,url,cap = d
    return f'''<article class="distro f-{fam}" id="d-{k}" data-fam="{fam}" data-level="{level}" tabindex="-1">
<button type="button" class="shot" data-full="img/{k}.webp" data-cap="{e(cap)}" aria-label="Enlarge screenshot of {e(name)}"><img src="img/{k}-sm.webp" width="640" height="360" loading="lazy" alt="{e(cap)}"></button>
<div class="body"><h3>{e(name)}</h3>
<p class="tags"><span class="fam">{e(FAM[fam])}</span> <span>{LEVEL[level]}</span></p>
<p>{e(summ)}</p>
<p><strong>Good for:</strong> {e(good)}</p>
<p><strong>Watch out:</strong> {e(watch)}</p>
<details><summary>Technical details</summary><dl>
<dt>Built on</dt><dd>{e(base)}</dd><dt>Updates</dt><dd>{e(upd)}</dd><dt>Packages</dt><dd>{e(pkg)}</dd><dt>Desktop</dt><dd>{e(desk)}</dd><dt>Minimum</dt><dd>Memory: {e(REQ[k][1])}. Free space: {e(REQ[k][2])}.{"" if REQ[k][4] else " Not confirmed."} <a href="install.html#requirements">All requirements</a></dd></dl></details>
<p class="shotcap">Pictured: {e(cap)}. <a href="{url}" target="_blank" rel="noopener">Visit the {e(name)} website</a></p></div></article>'''
CARDS = '\n'.join(card(d) for d in D)

def credit(k, v):
    author = v['author'].replace('\n', ' ')
    if 'Unknown author' in author: author = 'Author not stated (see the file page)'
    if k == 'torvalds': author = 'Krd (photo), Von Sprat (crop)'
    if k == 'tux': author = 'Larry Ewing (lewing@isc.tamu.edu) and The GIMP; vector version by Simon Budig and Garrett LeSage'
    if k == 'torvalds': change = 'cropped, resized, converted to WebP'
    elif k == 'tux': change = 'trimmed, resized, converted to WebP'
    elif k.startswith('in-'): change = 'resized, converted to WebP'
    else: change = 'resized and converted to WebP; some also cropped'
    title = v['title'].replace('File:', '').rsplit('.', 1)[0]
    lic = v['license']
    if v.get('licurl'): lic = f'<a href="{e(v["licurl"])}" target="_blank" rel="noopener">{e(lic)}</a>'
    elif lic == 'Attribution': lic = 'free use with attribution'
    else: lic = e(lic)
    return f'<li><a href="{e(v["page"])}" target="_blank" rel="noopener">{e(title)}</a>. {e(author)}. {lic}. Changes: {change}.</li>'
CREDITS = '\n'.join(credit(k, v) for k, v in meta.items())

TAGS = {'free': 'Free', 'paid': 'Paid', 'oss': 'Open source'}
def app(a):
    name, cat, plat, status, note, alts = a
    kind = 'soon' if 'beta' in status or 'development' in status else 'no'
    rows = ''.join(f'<li data-tags="{" ".join(t)}"><b>{e(n)}</b> ' + ''.join(f'<span class="tag t-{x}">{TAGS[x]}</span>' for x in t) + f'<span class="why">{e(w)}</span></li>' for n, t, w in alts)
    note = f'<p class="appnote">{e(note)}</p>' if note else ''
    return f'<article class="app" data-cat="{cat}"><h2>{e(name)}</h2><p class="meta"><span class="status {kind}">{e(status)}</span> <span>Made for {e(plat)}</span></p>{note}<h3>Use instead</h3><ul>{rows}</ul></article>'
APPHTML = '\n'.join(app(a) for a in APPS)
CATCHIPS = '\n'.join(f'      <button type="button" data-cat="{k}" aria-pressed="false">{v}</button>' for k, v in CATS.items())

# Install walkthrough pictures: file name, width, height, caption
SHOTS = {
 'in-etcher': (802, 507, 'balenaEtcher: select the image, select the drive, flash'),
 'in-fmw': (662, 539, 'Fedora Media Writer can download the image for you'),
 'in-rufus': (474, 719, 'Rufus on Windows, with an Ubuntu image selected'),
 'in-bootmenu': (1103, 900, 'Boot device choices in a ThinkPad setup screen'),
 'gentoo': (1280, 720, 'A live session: Gentoo running from USB with KDE Plasma'),
 'in-ready': (959, 678, 'Ubuntu lists the disk changes before making them (partly in Catalan)'),
 'in-try': (1200, 678, 'Ubuntu copying files'),
 'in-fedora': (1200, 675, 'Fedora 42 installer, language screen'),
 'in-debian': (800, 600, 'Debian 12 installer, language screen'),
 'in-calamares': (1186, 821, 'Calamares welcome screen with its steps in the sidebar'),
 'in-arch': (1200, 750, 'archinstall asking you to confirm the configuration'),
 'in-grub': (1200, 643, 'The GRUB menu offering Ubuntu or Windows'),
 'in-update': (790, 602, 'Linux Mint Update Manager'),
}
def shot(m):
    k = m.group(1); w, h, cap = SHOTS[k]
    return f'<figure class="step-shot"><button type="button" class="shot" data-full="img/{k}.webp" data-cap="{e(cap)}" aria-label="Enlarge: {e(cap)}"><img src="img/{k}.webp" width="{w}" height="{h}" loading="lazy" alt="{e(cap)}"></button><figcaption>{e(cap)}</figcaption></figure>'

def reqrow(d):
    k, name = d[0], d[1]
    cpu, mem, disk, ram, ok, url, note = REQ[k]
    flag = '' if ok else ' <span class="unsure">Not confirmed</span>'
    note = f'<small>{e(note)}</small>' if note else ''
    return f'<tr data-need="{ram}"><th><a href="distros.html#d-{k}">{e(name)}</a>{flag}{note}</th><td data-label="Processor">{e(cpu)}</td><td data-label="Memory">{e(mem)}</td><td data-label="Free space">{e(disk)}</td><td data-label="Source"><a href="{e(url)}" target="_blank" rel="noopener">{"Official page" if ok else "Project site"}</a></td></tr>'
REQROWS = '\n'.join(reqrow(d) for d in D)

# file, nav label, title, description, scripts
PAGES = [
 ('index', 'What it is', 'Find your Linux', 'A beginner guide to Linux and its distributions. Explore a family tree of distros, learn what a kernel and a distro are, then choose and install one.', []),
 ('families', 'Families', 'Linux families', 'The main Linux distribution families, Debian, Red Hat and Fedora, Arch, SUSE and independents, and how their updates arrive.', []),
 ('distros', 'Distros', 'Linux distros', 'Profiles of 18 Linux distributions with screenshots, filters and search.', ['app']),
 ('choose', 'Find yours', 'Find your distro', 'Answer four questions and get three Linux distro suggestions with reasons.', ['distros-data', 'chooser', 'app']),
 ('desktops', 'Desktops', 'Linux desktop environments', 'GNOME, KDE Plasma, Xfce and Cinnamon compared with screenshots and close-ups.', []),
 ('apps', 'Apps', 'Apps that do not run on Linux', 'Windows and macOS apps without Linux support, with free, paid and open source alternatives you can filter.', ['app']),
 ('commands', 'Commands', 'Linux commands', 'Package manager commands for each Linux family and everyday terminal commands.', ['app']),
 ('install', 'Install', 'Install Linux', 'Install Linux step by step with screenshots, check minimum requirements for 18 distros and fix common problems.', ['app']),
 ('glossary', 'Glossary', 'Linux glossary', 'Plain definitions of Linux words such as distro, kernel, shell and ISO.', []),
 ('quiz', 'Quiz', 'Linux quiz', 'A ten question quiz on Linux basics with explanations and a score.', ['quiz']),
 ('credits', None, 'Image credits', 'Authors and licences of the images in this Linux guide.', []),
]
ORDER = [p for p in PAGES if p[1]]
DIALOG = '\n<dialog id="zoom" aria-label="Screenshot"><img alt=""><p></p><button type="button" id="zoom-close">Close</button></dialog>'
shell = (SRC / 'shell.html').read_text()
for i, (slug, label, title, desc, scripts) in enumerate(PAGES):
    nav = ''.join(f'<a href="{s}.html"{" aria-current=page" if s == slug else ""}>{l}</a>' for s, l, *_ in ORDER)
    nxt = f'<a class="next" href="{ORDER[i+1][0]}.html"><span>Next stop</span><b>{ORDER[i+1][2]}</b></a>' if label and i + 1 < len(ORDER) else ''
    body = (SRC / 'pages' / f'{slug}.html').read_text()
    for key, val in (('TREE', TREE), ('CARDS', CARDS), ('CREDITS', CREDITS), ('APPS', APPHTML), ('CATCHIPS', CATCHIPS), ('REQROWS', REQROWS)):
        body = body.replace('{{' + key + '}}', val)
    body = re.sub(r'\{\{SHOT:([\w-]+)\}\}', shot, body)
    if slug in ('distros', 'install'): body += DIALOG
    js = '\n'.join(f'<script src="{n}.js"></script>' for n in ['nav'] + scripts)
    page = shell
    for key, val in (('TITLE', title), ('SEARCH', desc), ('SLUG', slug), ('NAV', nav), ('BODY', body), ('NEXT', nxt), ('SCRIPTS', js)):
        page = page.replace('{{' + key + '}}', val)
    (OUT / f'{slug}.html').write_text(page)
(OUT / 'distros-data.js').write_text('// Generated by src/build.py\nconst DISTROS = ' + json.dumps({d[0]: d[8] for d in D}, ensure_ascii=False, indent=1) + ';\n')
print(len(PAGES), 'pages,', len(D), 'distros,', len(APPS), 'apps,', len(meta), 'credits')

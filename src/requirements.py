"""Minimum requirements per distro, looked up December 2026.

ram is the memory figure in GB used by the "How much memory" buttons.
confirmed=False means no official figure was found, so the numbers are a guide.
"""
# key: (processor, memory, free space, ram, confirmed, source link, note)
REQ = {
 'mint': ('64-bit x86', '2 GB (4 GB recommended)', '20 GB (100 GB recommended)', 2, True, 'https://blog.linuxmint.com/?p=4981', ''),
 'ubuntu': ('2 GHz dual-core', '6 GB recommended', '25 GB', 6, True, 'https://ubuntu.com/download/desktop', 'On weaker computers, Ubuntu suggests a lighter flavour such as Xubuntu or Lubuntu.'),
 'popos': ('64-bit x86', '4 GB', '20 GB', 4, False, 'https://system76.com/pop', ''),
 'zorin': ('1 GHz dual-core, 64-bit', '2 GB', '15 GB', 2, True, 'https://help.zorin.com/docs/getting-started/system-requirements/', 'Core edition. Pro and Education need more space.'),
 'elementary': ('Dual-core 64-bit (Core i3 or similar recommended)', '4 GB recommended', '32 GB SSD recommended', 4, True, 'https://elementary.io/docs/installation', 'The project says there is no strict minimum.'),
 'debian': ('1 GHz', '1 GB (2 GB recommended)', '10 GB', 1, True, 'https://www.debian.org/releases/stable/amd64/ch03s04.en.html', 'Figures for a desktop install.'),
 'mx': ('1 GHz, 64-bit', '1 GB (2 GB recommended)', '10 GB (20 GB recommended)', 1, False, 'https://mxlinux.org', ''),
 'kali': ('64-bit x86', '2 GB recommended', '20 GB recommended', 2, True, 'https://www.kali.org/docs/installation/hard-disk-install/', 'With the default Xfce desktop. Without a desktop it needs far less.'),
 'fedora': ('2 GHz dual-core', '2 GB (4 GB recommended)', '15 GB (20 GB recommended)', 2, True, 'https://docs.fedoraproject.org/en-US/fedora/latest/release-notes/hardware_overview/', ''),
 'rocky': ('64-bit x86-64-v3 (about 2013 or newer)', '2 GB (4 GB or more with a desktop)', '10 GB (40 GB or more with a desktop)', 2, True, 'https://docs.rockylinux.org/10/guides/minimum_hardware_requirements/', ''),
 'arch': ('64-bit x86', '512 MB (the installer needs more)', '2 GB without a desktop', 0.5, True, 'https://wiki.archlinux.org/title/Installation_guide', 'A desktop adds to both figures.'),
 'endeavour': ('64-bit dual-core', '4 GB', '15 GB', 4, False, 'https://endeavouros.com', ''),
 'manjaro': ('Dual-core', '4 GB recommended', '30 GB recommended', 4, True, 'https://wiki.manjaro.org/index.php/About_Manjaro', 'The project wiki page may be dated.'),
 'cachyos': ('64-bit x86 (x86-64-v3 recommended)', '3 GB (8 GB recommended)', '30 GB (50 GB recommended)', 3, True, 'https://wiki.cachyos.org/installation/installation_prepare/', ''),
 'opensuse': ('64-bit x86-64-v2 (about 2008 or newer)', '2 GB', '40 GB with the default snapshots (8 GB for a minimal manual install)', 2, True, 'https://en.opensuse.org/Hardware_requirements', 'Processor level is for Leap 16.'),
 'gentoo': ('64-bit x86', '2 GB', '8 GB', 2, True, 'https://wiki.gentoo.org/wiki/Handbook:AMD64/Blocks/HWReqs', 'Space does not include swap.'),
 'nixos': ('64-bit x86', '3 GB for the graphical installer', '30 GB with a desktop', 3, False, 'https://wiki.nixos.org/wiki/NixOS_as_a_desktop', 'The memory figure comes from a user report.'),
 'alpine': ('64-bit x86', '128 MB (512 MB with a desktop)', '1 GB', 0.5, True, 'https://wiki.alpinelinux.org/wiki/Requirements', ''),
}

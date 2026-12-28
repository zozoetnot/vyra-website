# VYRA 2.5.0 Website Final Report

## Website

- Static HTML/CSS/JavaScript site
- Primary page: `index.html`
- GSAP alternative: `index.gsap.html`
- No framework build or package install is required
- No backend, database, account system or paid service is used

## Release packages

The exact 2.5.0 binaries were copied to:

- `public/downloads/VYRA-2.5.0-x64-Setup.exe`
- `public/downloads/VYRA-2.5.0-x64-portable.zip`

SHA-256 hashes:

- Installer: `50d7b161a3a20d2b45979e349a55ea37a373030a339904a3777a0b8f2dc5868c`
- Portable ZIP: `a378c147d4c55859b5af16815755ec0ad889d2a1860ea8839013ad3bff53f971`

The copied files match the original release artifacts byte-for-byte by SHA-256.

## Public release information

The site now presents VYRA 2.5.0 as the only public release. It includes:

- Installer and portable download cards
- File format and architecture
- File sizes
- SHA-256 checksums
- Windows 11 x64 target
- Windows 10 unvalidated notice
- x86 unsupported notice
- Unsigned executable notice
- Windows SmartScreen unfamiliar-app notice
- Installer and portable usage instructions

## Browser verification

- Primary page responded with HTTP 200
- GSAP page responded with HTTP 200
- Both download URLs responded with HTTP 200
- Primary and GSAP local asset checks found no missing local assets
- Desktop download cards rendered in two columns at 1440px
- Mobile download cards stacked at 390px
- Browser scroll width matched client width at the tested desktop and mobile widths
- No console errors were found after the GSAP listen-section fix

## Hosting

The project is compatible with:

- GitHub Pages
- Vercel static hosting

No custom domain or paid service is assumed.

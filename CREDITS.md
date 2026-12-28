# Credits

Third-party template, fonts, libraries, and media used by `index.html` and `index.gsap.html`.

## Website Template (MIT License)

- **Linea App Landing Page Template** by [8B](https://8b.com/) — [github.com/8bsite/app-landing-page-template](https://github.com/8bsite/app-landing-page-template). See [`LICENSE`](LICENSE).
- Copyright notice and `Design: 8B` footer credit preserved.

## VYRA Application & Media Assets

- **Application source, icons, mouse renders, crest, header artwork & benchmarks:** `VYRA-2.4.0_fire_timing_fix.zip` (`vyra/assets/`) and `vyra-web-media.zip` (`videos/`, `graphics/`, `screenshots/`).
- Original PNG/JPG/MP4 files are kept intact under `assets/`; WebP and AVIF variants are generated alongside them for faster web delivery.
- Note: Screenshot filenames with spaces and `&` (e.g., `Button Mapping.png`, `DPI & Sensitivity.png`, `Scroll & Wheel.png`) were normalized to kebab-case slugs under `assets/screenshots/` for URL safety.

## Fonts (SIL Open Font License 1.1)

- **Inter** (`Inter-Regular.ttf`, `Inter-Bold.ttf`) — bundled locally from `VYRA-2.4.0/vyra/assets/fonts/`. See [`assets/fonts/Inter-LICENSE.txt`](assets/fonts/Inter-LICENSE.txt).

## Libraries

- `index.html` uses **zero** external JavaScript libraries (CSS scroll-driven animations + inline script).
- `index.gsap.html` loads:
  - GSAP 3.13.0 (`gsap.min.js`, `ScrollTrigger.min.js`, `SplitText.min.js`) — GreenSock standard license: https://gsap.com/standard-license
  - Lenis 1.3.27 (`lenis.min.js`) — darkroom.engineering (MIT): https://github.com/darkroomengineering/lenis

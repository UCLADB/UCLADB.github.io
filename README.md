# UCLA Dragon Boat (`ucladb.github.io`)

Production static web application for the UCLA Dragon Boat club sports team, refactored from a legacy multi-page HTML/CSS site into a type-safe Astro architecture designed for **zero-code annual cabinet handoffs**, automated accessibility checks, and build-time media optimization.

## Engineering Highlights

- **Zero-Code Webmaster Workflow ("Backdoor" CMS):** Annual content (cabinet rosters, recruitment status, FAQ, sponsors, announcements, club history, alumni archive, and race results) lives in typed YAML under `src/content/` paired with media folders under `src/assets/`. Non-technical officers edit content and upload photos via [Pages CMS](https://pagescms.org) at `/admin/` (`.pages.yml`); each save commits to GitHub and runs CI checks before deployment.
- **Strict Build-Time Integrity:** Zod schemas (`src/lib/schemas.ts`) and Vitest (`tests/content.test.ts`) validate every YAML file, enforce 1:1 synchronization between `src/content/gallery.yaml` and `src/assets/gallery/*`, reject spaces or oversized assets (`> 15 MB`), and fail the build if any referenced image is missing.
- **Automated Image & Media Pipeline:** Built-in `astro:assets` + Sharp compiles raw DSLR race photography and cabinet headshots into 367 cached responsive WebP assets across 25 static pages, paired with a `YouTubeFacade` component to reduce initial third-party iframe overhead.
- **WCAG 2.1 AA & E2E Gating:** Playwright + `@axe-core/playwright` (`e2e/smoke-a11y.spec.ts`) checks routes on desktop (`1280x800`) and mobile (`390x844`) viewports for broken images, console/runtime errors, keyboard-accessible gallery lightbox navigation, mobile nav drawer behavior, legacy URL redirects (`/about/` -> `/team/`, `/join/` -> `/recruitment/`), and WCAG 2.1 A/AA violations.

## Verified Lighthouse Benchmarks (Home `/`)

| Category | Legacy (Mobile) | Refactored (Mobile) | Legacy (Desktop) | Refactored (Desktop) |
| :--- | :---: | :---: | :---: | :---: |
| **Performance** | 80 | **95** (+15) | 97 | **100** (+3) |
| **Accessibility** | 69 | **100** (+31) | 69 | **100** (+31) |
| **Best Practices** | 73 | **96** (+23) | 77 | **100** (+23) |
| **SEO** | 73 | **92** (+19) | 73 | **92** (+19) |

*Note: Measured via Chrome DevTools Lighthouse on `/` before and after refactor (legacy payload: 58 requests, 3.5 MB transferred, 6.6 MB resources; browser extensions were present in the profiled runs, so minor score variance is possible in Guest mode).*

## Tech Stack

- **Framework:** Astro 5 (static output), TypeScript (`strict`), Tailwind CSS v4 (`@tailwindcss/vite`)
- **Content & CMS:** YAML (`js-yaml`), Zod schemas, Pages CMS (`.pages.yml` + `/admin/` redirect)
- **Testing & CI/CD:** `astro check`, Vitest, Playwright, `@axe-core/playwright`, GitHub Actions -> GitHub Pages

## Local Development & Verification

    pnpm install
    pnpm dev              # Start local dev server
    pnpm run typecheck    # Astro & strict TypeScript diagnostics (0 errors)
    pnpm run test:content # Vitest Zod schema + asset integrity suite (11 tests)
    pnpm build            # Build static routes & optimized WebP assets
    pnpm run test:e2e     # Playwright desktop/mobile smoke + WCAG 2.1 AA axe tests
    pnpm run test         # Full CI pipeline (typecheck + Vitest + build + Playwright)

## Non-Technical Officer Handoff

Future UCLA Dragon Boat webmasters and cabinet members do **not** need to edit `.astro`, `.ts`, or `.css` files. See [`WEBMASTER_GUIDE.md`](./WEBMASTER_GUIDE.md) for step-by-step instructions on updating annual cabinet headshots, toggling recruitment status, uploading race albums, and logging alumni/race results.

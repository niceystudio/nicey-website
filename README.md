# Nicey website

Nicey Studio's site: an AI design systems agency. Built with [Astro](https://astro.build) and Tailwind, static, deployed on Vercel.

## Run it

```sh
npm ci
npm run dev      # http://localhost:4321
npm run build    # type check + production build
```

## Pages

| Address | File |
|---|---|
| `/` homepage | `src/pages/index.astro` → `src/directions/a/HomeA.astro` |
| `/work/<slug>` case studies | `src/pages/work/[slug].astro` → `src/components/case-study/CaseStudy.astro` |
| `/design-systems`, `/product-design` service pages | `src/pages/design-systems.astro`, `product-design.astro` → `src/directions/a/ServicePageA.astro` |
| `/packages` | `src/pages/packages.astro` → `src/directions/a/PackagesBodyA.astro`, the headline and timeline in `PackagesHeroA.astro`, the three steps as cards in `PackageStepsA.astro`, a row per offer in `PackageRowsA.astro`, scope and prices in `src/data/packages.ts`. The homepage shows the same cards (`PackagesBandA.astro`) |
| `/fix-ai-built-app` package page | `src/pages/fix-ai-built-app.astro` → `src/directions/a/FixAppBodyA.astro`, copy in `src/data/fix-app-page.ts`, scope and price in `src/data/packages.ts` |
| `/modernize-legacy-ui` for legacy products shipping with AI | `src/pages/modernize-legacy-ui.astro` → `src/directions/a/LegacyBodyA.astro`, copy in `src/data/legacy-ui-page.ts` |
| `/regulated-software-design` for regulated software | `src/pages/regulated-software-design.astro` → `src/directions/a/RegulatedBodyA.astro`, copy in `src/data/regulated-page.ts` |
| `/design-system-audit` free audit | `src/pages/design-system-audit.astro` → `src/directions/a/AuditBodyA.astro`, copy in `src/data/articles/design-system-audit.ts` |
| `/design-system-cost` guide | `src/pages/design-system-cost.astro` → `src/directions/a/CostBodyA.astro`, copy in `src/data/articles/design-system-cost.ts` |
| `/tools` | `src/pages/tools.astro`: every studio tool on one page, for the team. Unlisted |
| `/tools/light`, `bands`, `ribbon`, `tiles`, `field` | `src/pages/tools/`: shape a background, save it as PNG or MP4 (the old pixel field: PNG or SVG). Unlisted. The old `/studio/...` addresses redirect here |
| `/work/<slug>.md`, `/index.md`, `/design-systems.md`, `/product-design.md` | Markdown copies of the pages, for agents |
| `/ai-ready.md` | the self-check prompt's checklist |
| `/llms.txt`, `/sitemap.xml`, `/robots.txt` | generated in `src/pages` |

Search engines index only the pages in the sitemap. Team and utility pages set `noindex` on their layout; the agent files (`.md`, `llms.txt`, `llms-full.txt`, `tokens.json`) get it as a header in `vercel.json`. Don't block any of them in `robots.txt`: a blocked page's `noindex` is never read.

After each merge to `master`, `.github/workflows/indexnow.yml` sends the changed pages to IndexNow (Bing and others, not Google). To send every page, run that workflow by hand.

## Where to change things

- **Case study text and client facts:** `src/data/case-studies.ts` (each study's `client` holds the card, overview, challenge and result; lorem marks what is still to write). A study with `wip: true` has no page yet.
- **Links** (Book a call, Get a free audit, socials): `src/data/links.ts`
- **Homepage sections:** `src/directions/a/` (one file per section, e.g. `HeroA`, `ServicesA`, `ProcessA`)
- **Service pages:** `src/data/service-pages.ts` (hero, one section per included/ line, steps, FAQ). A photo or video spot without a file is a placeholder that names the suggested asset (`src/components/ui/Media.astro`).
- **Share images:** `public/share/`, one 1200×630 picture per page, named after its path (`work-everbreed.jpg`, `home.jpg`). The headline is part of the picture. The build fails when a page has none.
- **Articles at the bottom of a page** (after Book a call): `src/data/articles/` (`home.ts`, `design-systems.ts`, `product-design.ts`; `design-system-audit.ts` and `design-system-cost.ts` have a page of their own), rendered by `src/directions/a/ArticleA.astro`. Each H2 opens with a one- or two-sentence answer that stands on its own, for AI search.
- **Type:** Inter Display (headings), Inter (text), IBM Plex Mono (labels, code) and Happy Times (quotes), on the scale of designsystems.surf. Sizes are fixed px that step at 1080px and 810px: the `--text-*` tokens and "Type on smaller screens" in `src/styles/global.css`. See them on `/brand`. The studio tools still draw exported pictures in Stack Sans Headline and PT Serif, like the share images.
- **Styles and tokens:** `src/styles/global.css`, direction A in `src/directions/a/a.css` and `a-case.css`

## When an offer changes

A new name, price, scope or package is never one page. In the same change:

- Edit the facts in `src/data/packages.ts`. Pages read names, prices and times from there, so never type them by hand.
- Search `src/` for the old name and the old idea ("the sprint", "six weeks", "monthly"), and read the pages around it: homepage, `/packages`, both service pages, every problem page, the cost guide, the audit page, FAQs and articles.
- Update what people see before they arrive: page titles and descriptions, `llms.txt` (`src/lib/site-markdown.ts`), and the share image in `public/share/` when its headline changed.
- Add the old name to `RETIRED` in `src/integrations/seo-check.ts`. The build then fails on any page that still says it.

## Before a case study goes live

Check every new or changed case study, and any page that shows a client's work, against this list:

- The title and the challenge say what we made, not what was broken at the client. Never suggest a compliance, legal or security failure.
- No roadmap, unreleased work, internal process or staffing. No names of the client's internal files or tools.
- Screenshots use sample data: no customer names, build numbers or other companies.
- Each quote is approved, word for word, by the person who said it.
- Numbers show the result, not the size of the client's codebase.
- The client has seen the page and said yes in writing.

## Backgrounds

Each background has three parts: the drawing in `src/lib/<name>-field.ts`, the component in `src/components/ui/`, and the tool in `src/pages/tools/`.

- Shape one in its tool, press Copy as properties, paste the tag into the page. Light has Copy settings instead; its props have the same names.
- Bands, Ribbon and Tiles stand still unless you say `moving` or `mode="mouse"`. One moving thing per view.
- The sizes the tools export: `src/data/formats.ts`. The page around Bands, Ribbon and Tiles: `src/components/studio/Tool.astro` and `src/lib/studio.ts`. The sidebar: `src/components/studio/Shell.astro`, its links in `src/data/tools.ts`.

## Case-study films

Each case study has a short animated film in three scenes instead of the screens gallery.

- Files: `src/directions/a/FilmQBenchA.astro`, `FilmStatusA.astro`, `FilmEverbreedA.astro`; shared engine `src/lib/film.ts`, shared look `src/directions/a/film.css`
- `?scene=2` opens a film on its second scene; `?trace=1` records the cursor every 40 ms (for checking motion)
- The gallery is still in the code: remove `filmA` for a page in `src/pages/work/[slug].astro` to bring `ScreensBandA` back

# /design-systems page review

Status: **review only, no copy changed yet.** Written 2 Dec 2026.

Covers `src/data/service-pages.ts` (`designSystemsPage`), `src/data/articles/design-systems.ts` (the field guide) and `src/data/zero-drift.ts` (the steps shown on the page). /product-design comes next.

**What the page is for:** it's an SEO and GEO page. It explains the process, how a design system helps, and how we help. It doesn't need to name projects or people. It should be the page that search engines and AI answers quote when someone asks how to fix a drifting design system or make it ready for coding agents.

## Verdict

The technical side is already solid:
- `Service`, `FAQPage`, `Article` and `BreadcrumbList` JSON-LD
- a Markdown twin at `/design-systems.md`, listed in `/llms.txt` and the sitemap
- every section opens with an answer that still makes sense when quoted on its own

The weak spot is the content. Much of it describes a generic agency process rather than ours. In a few places it promises things we don't do, or do differently. Generic content is also what AI answers skip: they cite pages that say something specific and confident.

## 1. Inconsistencies on the page (fix first)

| # | Where | Problem | Fix |
|---|---|---|---|
| 1 | Zero Drift step 02 vs. article, offers, `/ai-ready.md` | Step 02 says the audit scores **five** pillars; everywhere else it's **seven**. The homepage report (`ReportA.astro`) shows five *different* pillar names. | Pick one list and one set of names, and use it everywhere. **Decision.** |
| 2 | Article · AI-ready callout | "Run the **four** checks" links to a prompt that runs seven pillars. | Say "the seven pillars", or present the four checks as one pillar inside them. |
| 3 | Article · Components, offer 3 | States listed as default, hover, focus, **pressed**, disabled, error. Our libraries use *filled*, not pressed. | Drop the fixed list and state the rule: every state that looks different gets its own token. |
| 4 | Offer 2, FAQ on dark mode and brands | Light, dark and brand modes are implied as standard. Our modes have been light-only and breakpoint (sm/md/lg) modes. | "Modes for theme, brand or breakpoint, from one model." |
| 5 | Article and offers | Projects are named and their figures are used as proof again and again. | Not needed here. Either state the figures without a name ("in a library of 1,610 variants, 99.5% of values bound to a token") or drop them and link to /work. **Decision.** |

## 2. Process claims that don't match how we work

These matter more on a GEO page than anywhere else. An AI answer will quote them as *our* method.

| # | The page says | How we actually work | Suggested copy |
|---|---|---|---|
| 6 | "A context file for every token and component" (offer 4, step 04, FAQ, article table) | We don't keep a separate file per component. Each component carries a one-sentence description in Figma, and its full contract lives in code next to it (props, tokens, rules), plus one rules file for agents. Nothing gets copied by hand, so nothing drifts. | "One line in Figma, the contract in code, one rules file for agents." This is a stronger and more quotable claim than the current one. |
| 7 | A fixed pipeline: Figma → W3C token JSON → Style Dictionary → CI | We pick one source per team (Figma or the repo), generate the other side, and fail the build when they disagree. The build is a small script, not Style Dictionary, and the JSON is DTCG-style, not strict W3C. | Describe the principle: "one source, the other side generated, a gate that fails on drift". Name tools only as examples. |
| 8 | Code Connect presented as *the* Figma-to-code contract | Code Connect is optional for us and isn't proof that every component is mapped. | "A component map (Code Connect where it fits)". |
| 9 | The audit scores pillars as "pass, partial or fail" | We report counts, with each finding tagged by where it gets fixed: Figma, code, or a decision for the team. Defects are T1 blocking (must be zero), T2 architectural (logged), T3 minor (a small allowance per component). | Use our format. The three tags are a concrete detail people remember. |
| 10 | Monthly systems-partner retainer (offer 5, FAQ, last article section) | This isn't a settled offer. | Keep, reword or cut. **Decision.** |

## 3. Our ideas the page is missing (the GEO opportunity)

These are specific, opinionated and quotable. Each could be an H2 or FAQ answer that AI search picks up:

- **Rules, facts, gaps.** Rules state the target and are never softened to match the code. Facts are measured from the code and generated, never hand-written. The gap list maps one to the other, and deleting a row is the unit of progress.
- **A gate beats a document.** A lint rule enforces the tokens whether or not an agent read a single doc. "A colour class with no token renders nothing and still passes review; only a gate catches it every time."
- **Fix the model, not the screen.** It appears once; it deserves its own heading.
- **Decide before you build.** Agree the decisions first, prove them on one thin slice (one component and one page), then roll out. Each component gets a short spec, approved before anything is drawn.
- **Improve metadata, not names.** Stable IDs mean nothing is renamed until it's safe to.
- **A semantic token earns its place.** "A semantic token with one consumer is just a longer name for a primitive." That's sharper than the textbook three-layer explanation.
- **Generated, not retyped.** Code config comes from the source. Hand-written alias layers are where drift starts.
- **Deprecate first, delete later**, with the changelog kept inside the token file. A better governance answer than "a named owner and a monthly review".

## 4. SEO / GEO content notes

- **H2s as the questions people ask.** Some already are ("What is a design system?"). Make the rest query-shaped too:
  - "Components an agent can use correctly" → "How do you make components coding agents use correctly?"
  - "Who maintains the system afterwards" → "Who maintains a design system after it's built?"
  - "Keeping Figma and code in sync" → "How do you keep Figma and code in sync?"
- **Questions that have no answer on the page yet.** Add them to the FAQ:
  - How long does a design system audit take?
  - What is design drift?
  - Do we have to stop shipping to migrate?
  - Can we start with the components we already have?
  - What does an agent need from a design system?
- **Repetition.** The article repeats the offers almost line for line (seven pillars, three token layers, states, retainer). Two blocks saying the same thing on one page dilutes both. The offers should say what you get; the article should explain how and why, in more depth.
- **The definition answer** ("A design system is the single source…") is good. Keep it word for word stable, because it's the line most likely to be quoted.
- **Tool names.** "Claude Code, Cursor and Copilot read Figma through MCP" is good for entity matching. Add the Figma MCP by name.
- **No invented numbers, no revenue or retention claims.** None are on the page now. ✔

## Decisions before the rewrite

1. Audit pillars: seven or five, and which names?
2. Proof figures: keep them without project names, or drop them and link to /work?
3. Monthly retainer: keep, reword or cut?
4. Replace "a context file per component" with "one line in Figma, the contract in code"? (Recommended.)

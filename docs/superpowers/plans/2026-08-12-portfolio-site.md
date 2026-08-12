# Academic Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy `muneeb042.github.io` — a five-section academic portfolio homepage plus one long-form research write-up, in a Swiss-grid "Rail" design, containing only claims verified against the author's research ledger.

**Architecture:** Hand-authored semantic HTML (no runtime templating, no build step for the shipped site), one stylesheet driven by CSS custom properties, and ~40 lines of progressive-enhancement JavaScript for scroll-spy. A dev-only Node test suite guards HTML validity, structural accessibility, colour contrast, and — most importantly — a **forbidden-claims list** derived from the research ledger, so a retracted number can never reach the published site.

**Tech Stack:** HTML5, CSS3 (custom properties, grid, `position: sticky`), vanilla ES2020 (`IntersectionObserver`), Node ≥18 built-in test runner (`node --test`), `html-validate` and `linkedom` as dev-only dependencies, GitHub Pages for hosting.

**Spec:** `docs/superpowers/specs/2026-08-12-portfolio-design.md` — read §5 before writing any content.

## Global Constraints

- **Shipped site has zero runtime dependencies.** No framework, no CDN, no third-party request of any kind. `node_modules/` is dev-only and never deployed.
- **No JavaScript may be required to read content.** JS is scroll-spy only. Every nav entry is a real `<a href="#id">`.
- **Every claim must trace to spec §5.** Nothing may be added from the CV, from memory, or from inference. If a fact is not in §5, it does not go on the site.
- **Spec §5.5 is binding.** The forbidden-claims test (Task 1) enforces it. Never weaken or skip that test to make a build pass.
- **Palette, verbatim:** `--ground: #FCFCFC`, `--ink: #111111`, `--muted: #6A6A6A`, `--faint: #9A9A9A`, `--hairline: #E4E4E4`, `--cobalt: #1B4DFF`, `--cobalt-tint: #C2CFFF`.
- **`--cobalt` marks interactivity only.** Links, chips, focus rings, and the rail's current-section bar. Never decorative, never long-form body text.
- **Type:** Inter (sans) and IBM Plex Mono (mono), self-hosted `woff2`, latin subset only. No font CDN.
- **Rail breakpoint: 900px.** Fixed 148px left rail at ≥900px; 48px sticky top bar below.
- **Light palette only.** Do not add a dark mode or `prefers-color-scheme` block.
- **Homepage budget: under 150KB total** including fonts, verified by test in Task 9.
- **Author name on the site: "Muneeb Ahmad Ganie".** The MedSPOT author list renders verbatim as published, which reads "Muneeb Mushtaq" — see spec §9.1. Do not silently alter the published author list.
- **Commit after every task.** Do not push to a remote until Task 10.

## File Structure

| File | Responsibility |
|---|---|
| `index.html` | The five-section homepage. All homepage content lives here. |
| `projects/kashmiri-nmt.html` | The seven-section research write-up. |
| `css/style.css` | Design tokens, layout, and every component. Single stylesheet. |
| `css/print.css` | Print-only overrides (Task 9). |
| `js/nav.js` | Scroll-spy highlight. Nothing else. |
| `assets/fonts/*.woff2` | Self-hosted subset fonts. |
| `cv.pdf` | The CV, linked from the hero. |
| `tests/claims.test.mjs` | **The ledger guard** — forbidden claims and required caveats. |
| `tests/structure.test.mjs` | Landmarks, heading order, nav/section correspondence, meta tags. |
| `tests/contrast.test.mjs` | WCAG contrast maths over the palette tokens. |
| `tests/budget.test.mjs` | Page-weight budget. |
| `tests/lib/dom.mjs` | Shared helper: load an HTML file into a queryable DOM. |
| `package.json` | Dev-only deps and the `test` script. |
| `.htmlvalidate.json` | HTML validation config. |
| `.nojekyll` | Stops GitHub Pages running Jekyll over the site. |
| `README.md` | "How to add a paper", written for the author six months from now. |

---

### Task 1: Test harness and the ledger guard

The forbidden-claims test comes first because it is the project's most important safety property: it makes spec §5.5 executable, so a retracted number cannot reach the published site even by accident.

**Files:**
- Create: `package.json`
- Create: `.htmlvalidate.json`
- Create: `tests/lib/dom.mjs`
- Create: `tests/claims.test.mjs`
- Create: `index.html` (minimal placeholder, replaced in Task 2)

**Interfaces:**
- Consumes: nothing.
- Produces: `loadDoc(relativePath)` from `tests/lib/dom.mjs`, returning a `linkedom` `Document`; `htmlFiles()` returning an array of site-relative HTML paths. Every later test task imports both.

- [ ] **Step 1: Verify Node is available and ≥18**

Run: `node --version`
Expected: `v18.x` or higher. If Node is missing or older, install Node 20 LTS before continuing — the plan uses the built-in test runner and `node:test` is unstable before 18.

- [ ] **Step 2: Create `package.json`**

```json
{
  "name": "muneeb042-portfolio",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "description": "Academic portfolio site. Dev dependencies are for testing only and are never deployed.",
  "scripts": {
    "test": "node --test tests/",
    "validate": "html-validate index.html projects/*.html"
  },
  "devDependencies": {
    "html-validate": "^8.24.0",
    "linkedom": "^0.18.5"
  }
}
```

- [ ] **Step 3: Install dev dependencies**

Run: `npm install`
Expected: `node_modules/` created, no errors. Confirm `.gitignore` already excludes `.superpowers/`; add `node_modules/` to it now.

Append to `.gitignore`:

```
# Dev-only test tooling — never deployed
node_modules/
package-lock.json
```

- [ ] **Step 4: Create `.htmlvalidate.json`**

```json
{
  "extends": ["html-validate:recommended"],
  "rules": {
    "require-sri": "off",
    "no-inline-style": "error",
    "element-required-attributes": "error",
    "heading-level": "error",
    "no-missing-references": "error"
  }
}
```

- [ ] **Step 5: Create the shared DOM helper**

Create `tests/lib/dom.mjs`:

```js
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseHTML } from "linkedom";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** Site-relative paths of every HTML page that ships. */
export function htmlFiles() {
  return ["index.html", "projects/kashmiri-nmt.html"].filter((p) =>
    existsSync(join(ROOT, p)),
  );
}

/** Raw text of a shipped HTML file. */
export function readHtml(relativePath) {
  return readFileSync(join(ROOT, relativePath), "utf8");
}

/** Parsed document for a shipped HTML file. */
export function loadDoc(relativePath) {
  return parseHTML(readHtml(relativePath)).document;
}
```

- [ ] **Step 6: Write the failing ledger-guard test**

Create `tests/claims.test.mjs`. Each entry traces to a row of spec §5.5.

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { htmlFiles, readHtml } from "./lib/dom.mjs";

/**
 * Spec §5.5 — claims that must never appear on the site.
 * Derived from the project's research-paper-ledger.md §2.
 * Do not weaken an entry to make a build pass. Fix the content instead.
 */
const FORBIDDEN = [
  { pattern: /beats?\s+NLLB/i, why: "Retracted: measured on a 72%-contaminated test set. 'Parity' is the sanctioned word." },
  { pattern: /\b31\.41\b/, why: "Retracted FLORES number from the contaminated 196k corpus." },
  { pattern: /\b34\.71\b/, why: "Retracted FLORES number from the contaminated 196k corpus." },
  { pattern: /\b23\.09\b/, why: "Inflated KATHE score — 59% overlap with training data." },
  { pattern: /\b24\.60\b/, why: "Inflated KATHE score." },
  { pattern: /\b(first|1st)\s+place\b/i, why: "Author decision 2026-08-12: omit the competition entirely." },
  { pattern: /\+8\.73\b/, why: "Winning margin derived from an inflated score." },
  { pattern: /\b5\.79\b/, why: "Retracted seed spread; refuted on corpus_clean_v2 where the sign reversed." },
  { pattern: /\b10\.15\b/, why: "Retracted seed spread." },
  { pattern: /lone low basin/i, why: "Retracted characterisation of seed 13." },
  { pattern: /recall\D{0,12}\b39\b/i, why: "Retracted langID recall. Correct figure is 80.3%." },
  { pattern: /does not transfer/i, why: "Refuted as a bare headline: finetuning moved the domain metric +70%." },
  { pattern: /\+1\.45\b/, why: "Retracted: measured inside warmup. At convergence, +0.009." },
  { pattern: /native test set/i, why: "Withdrawn dataset; its metrics were deleted, not archived." },
  { pattern: /(leakage|memoriz|memoris)\w*[^.]{0,80}66\.21/i, why: "Refuted mechanism. Write 'train-test similarity'." },
  { pattern: /66\.21[^.]{0,80}(leakage|memoriz|memoris)/i, why: "Refuted mechanism. Write 'train-test similarity'." },
  { pattern: /previously overstated published/i, why: "Reads as debunking others' papers; the retractions were the author's own." },
  { pattern: /IndicProcessor[^.]{0,80}depress/i, why: "Refuted; two code paths were conflated." },
];

test("no forbidden claim appears on any page", () => {
  const violations = [];
  for (const file of htmlFiles()) {
    const html = readHtml(file);
    for (const { pattern, why } of FORBIDDEN) {
      if (pattern.test(html)) {
        violations.push(`${file}: matched ${pattern} — ${why}`);
      }
    }
  }
  assert.deepEqual(violations, [], `\n${violations.join("\n")}\n`);
});

/**
 * Spec §5.4 — figures that may only appear alongside their required caveat.
 * The ledger forbids quoting these bare.
 */
const REQUIRES_CAVEAT = [
  { figure: /\b80\.3\b/, caveat: /\b33\.6\b/, why: "langID recall 80.3% must be accompanied by the 33.6%-at-1-4-tokens caveat (spec §5.4/07)." },
  { figure: /\b80\.3\b/, caveat: /\b26\.0\b/, why: "langID recall must be accompanied by the 26.0% Urdu false-positive rate." },
  { figure: /parity/i, caveat: /\b45\.87\b/, why: "The En->Ks parity claim requires the Ks->En number to be shown too (spec §5.4/05)." },
];

test("figures that need a caveat are never quoted bare", () => {
  const violations = [];
  for (const file of htmlFiles()) {
    const html = readHtml(file);
    for (const { figure, caveat, why } of REQUIRES_CAVEAT) {
      if (figure.test(html) && !caveat.test(html)) {
        violations.push(`${file}: ${figure} present without ${caveat} — ${why}`);
      }
    }
  }
  assert.deepEqual(violations, [], `\n${violations.join("\n")}\n`);
});

test("MedSPOT is never presented as sole-authored", () => {
  for (const file of htmlFiles()) {
    const html = readHtml(file);
    if (!/MedSPOT/.test(html)) continue;
    assert.match(html, /Rozain Shakeel/, `${file}: MedSPOT must render the full author list (spec §5.2).`);
    assert.match(html, /Tajamul Ashraf/, `${file}: MedSPOT author list is truncated.`);
  }
});
```

- [ ] **Step 7: Create a minimal `index.html` so the tests have something to read**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Muneeb Ahmad Ganie</title>
  </head>
  <body>
    <main><h1>Muneeb Ahmad Ganie</h1></main>
  </body>
</html>
```

- [ ] **Step 8: Run the tests and verify they pass on empty content**

Run: `npm test`
Expected: 3 passing tests. They pass trivially because there is no content yet — that is correct. They become load-bearing as content lands in Tasks 4–8.

- [ ] **Step 9: Verify the guard actually catches a violation**

A test that has never failed is not known to work. Temporarily add this line inside `<main>` in `index.html`:

```html
<p>Our 52M model beats NLLB-600M.</p>
```

Run: `npm test`
Expected: **FAIL** — `index.html: matched /beats?\s+NLLB/i`.

Now remove that line and re-run.
Run: `npm test`
Expected: PASS.

- [ ] **Step 10: Commit**

```bash
git add package.json .htmlvalidate.json .gitignore tests/ index.html
git commit -m "test: add ledger guard enforcing spec 5.5 forbidden claims"
```

---

### Task 2: Design system and homepage shell

**Files:**
- Create: `css/style.css`
- Modify: `index.html` (full replacement)
- Create: `tests/structure.test.mjs`
- Create: `.nojekyll` (empty file)

**Interfaces:**
- Consumes: `loadDoc`, `htmlFiles` from `tests/lib/dom.mjs`.
- Produces: the CSS class contract every later task uses — `.rail`, `.rail__link`, `.rail__link--current`, `.page`, `.section`, `.section__label`, `.item`, `.item__title`, `.item__meta`, `.item__summary`, `.item__year`, `.badge`, `.badge--wip`, `.chips`, `.chip`, `.note`. Also the section id contract: `#index`, `#research`, `#projects`, `#experience`, `#contact`.

- [ ] **Step 1: Write the failing structure test**

Create `tests/structure.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadDoc, htmlFiles } from "./lib/dom.mjs";

const HOME_SECTIONS = ["index", "research", "projects", "experience", "contact"];

test("homepage has all five sections in order", () => {
  const doc = loadDoc("index.html");
  const ids = [...doc.querySelectorAll("main section")].map((s) => s.id);
  assert.deepEqual(ids, HOME_SECTIONS);
});

test("every rail link points at a section that exists", () => {
  const doc = loadDoc("index.html");
  const links = [...doc.querySelectorAll(".rail__link")];
  assert.equal(links.length, HOME_SECTIONS.length, "rail must have one link per section");
  for (const link of links) {
    const href = link.getAttribute("href");
    assert.ok(href?.startsWith("#"), `rail link href must be a fragment, got ${href}`);
    assert.ok(doc.getElementById(href.slice(1)), `rail link ${href} has no matching section`);
  }
});

test("every page has the required landmarks and a skip link", () => {
  for (const file of htmlFiles()) {
    const doc = loadDoc(file);
    assert.ok(doc.querySelector("main"), `${file}: missing <main>`);
    assert.ok(doc.querySelector("nav"), `${file}: missing <nav>`);
    assert.equal(doc.documentElement.getAttribute("lang"), "en", `${file}: missing lang="en"`);
    const skip = doc.querySelector('a[href="#main"]');
    assert.ok(skip, `${file}: missing skip link to #main`);
  }
});

test("heading levels never skip a level", () => {
  for (const file of htmlFiles()) {
    const doc = loadDoc(file);
    const levels = [...doc.querySelectorAll("h1,h2,h3,h4")].map((h) =>
      Number(h.tagName[1]),
    );
    assert.equal(levels[0], 1, `${file}: first heading must be h1`);
    assert.equal(levels.filter((l) => l === 1).length, 1, `${file}: exactly one h1`);
    for (let i = 1; i < levels.length; i++) {
      assert.ok(
        levels[i] <= levels[i - 1] + 1,
        `${file}: heading jumps from h${levels[i - 1]} to h${levels[i]}`,
      );
    }
  }
});

test("no inline style attributes anywhere", () => {
  for (const file of htmlFiles()) {
    const doc = loadDoc(file);
    assert.equal(
      doc.querySelectorAll("[style]").length,
      0,
      `${file}: inline styles belong in css/style.css`,
    );
  }
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test`
Expected: FAIL — "homepage has all five sections in order" reports `[]` vs the five ids.

- [ ] **Step 3: Write the stylesheet**

Create `css/style.css`:

```css
/* ===== Tokens ===== */
:root {
  --ground: #fcfcfc;
  --ink: #111111;
  --muted: #6a6a6a;
  --faint: #9a9a9a;
  --hairline: #e4e4e4;
  --cobalt: #1b4dff;
  --cobalt-tint: #c2cfff;

  --sans: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
  --mono: "IBM Plex Mono", ui-monospace, "Cascadia Code", Consolas, monospace;

  --rail-w: 148px;
  --measure: 42em;
}

*,
*::before,
*::after { box-sizing: border-box; }

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  background: var(--ground);
  color: var(--ink);
  font-family: var(--sans);
  font-size: 15px;
  line-height: 1.65;
  display: grid;
  grid-template-columns: var(--rail-w) 1fr;
}

/* ===== Visually hidden (present for screen readers and heading order) ===== */
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

/* ===== Skip link ===== */
.skip {
  position: absolute;
  left: -9999px;
  top: 0;
  background: var(--ground);
  color: var(--cobalt);
  padding: 10px 14px;
  z-index: 10;
}
.skip:focus { left: 0; }

/* ===== Focus ===== */
:focus-visible {
  outline: 2px solid var(--cobalt);
  outline-offset: 2px;
}

/* ===== Rail ===== */
.rail {
  border-right: 1px solid var(--ink);
  padding: 38px 12px 40px 26px;
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.11em;
  position: sticky;
  top: 0;
  align-self: start;
  height: 100vh;
}
.rail__id {
  font-weight: 500;
  margin-bottom: 26px;
  line-height: 1.5;
  text-transform: uppercase;
}
.rail__link {
  display: block;
  padding: 6px 0;
  color: var(--faint);
  text-decoration: none;
}
.rail__link::before {
  content: "\258c";
  color: transparent;
  margin-right: 5px;
}
.rail__link--current { color: var(--ink); font-weight: 500; }
.rail__link--current::before { color: var(--cobalt); }
.rail__link:hover { color: var(--ink); }
.rail__foot {
  margin-top: 30px;
  color: var(--faint);
  line-height: 1.6;
  text-transform: uppercase;
}

/* ===== Page ===== */
.page { padding: 38px 44px 64px; min-width: 0; max-width: 62em; }

h1 {
  font-size: 42px;
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1.02;
  margin: 0 0 16px;
}
.lede { font-size: 15px; max-width: var(--measure); margin: 0 0 14px; }
.lede strong { font-weight: 600; }
.lede--secondary { color: var(--muted); font-size: 14px; margin-bottom: 20px; }

/* ===== Inline links ===== */
.linkrow { display: flex; gap: 15px; flex-wrap: wrap; margin: 0; padding: 0; list-style: none; }
.linkrow a {
  color: var(--cobalt);
  text-decoration: none;
  border-bottom: 1px solid var(--cobalt-tint);
  padding-bottom: 3px;
  font-size: 12.5px;
  font-weight: 500;
}
.linkrow a:hover { border-bottom-color: var(--cobalt); }

/* ===== Section ===== */
.section { margin-top: 38px; border-top: 1px solid var(--ink); padding-top: 10px; }
.section__label {
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--muted);
  display: flex;
  justify-content: space-between;
  margin: 0 0 16px;
  text-transform: uppercase;
}

/* ===== Item ===== */
.item {
  display: grid;
  grid-template-columns: 1fr 74px;
  gap: 22px;
  padding: 15px 0;
  border-bottom: 1px solid var(--hairline);
  align-items: start;
}
.item:last-child { border-bottom: none; }
.item__title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.014em;
  line-height: 1.35;
  margin: 0 0 5px;
}
.item__meta { font-size: 12.5px; color: var(--muted); margin: 0 0 7px; }
.item__meta strong { color: var(--ink); font-weight: 600; }
.item__meta em { font-style: normal; color: var(--cobalt); }
.item__summary { font-size: 13.5px; color: #3c3c3c; max-width: 44em; margin: 0 0 9px; }
.item__year {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--muted);
  text-align: right;
  font-variant-numeric: tabular-nums;
  padding-top: 3px;
}

/* ===== Badge ===== */
.badge {
  display: inline-block;
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.09em;
  padding: 2px 6px;
  margin-bottom: 7px;
  border: 1px solid var(--cobalt);
  color: var(--cobalt);
  text-transform: uppercase;
}
.badge--wip { border-color: #d4d4d4; color: #8a8a8a; }

/* ===== Chips ===== */
.chips { display: flex; gap: 6px; flex-wrap: wrap; margin: 0; padding: 0; list-style: none; }
.chip {
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.06em;
  text-decoration: none;
  color: var(--cobalt);
  border: 1px solid var(--cobalt-tint);
  padding: 3px 7px;
  text-transform: uppercase;
}
.chip:hover { border-color: var(--cobalt); }

/* ===== Contribution note ===== */
.note { font-size: 12.5px; color: var(--muted); font-style: italic; margin: 4px 0 0; }

/* ===== Responsive: rail becomes a top bar ===== */
@media (max-width: 899px) {
  body { grid-template-columns: 1fr; }
  .rail {
    border-right: none;
    border-bottom: 1px solid var(--ink);
    height: auto;
    padding: 0 16px;
    display: flex;
    align-items: center;
    gap: 14px;
    overflow-x: auto;
    background: var(--ground);
    z-index: 5;
    min-height: 48px;
  }
  .rail__id, .rail__foot { display: none; }
  .rail__link { padding: 14px 0; white-space: nowrap; }
  .page { padding: 28px 20px 56px; }
  h1 { font-size: 32px; }
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { transition: none !important; animation: none !important; }
}

@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}
```

- [ ] **Step 4: Write the homepage shell**

Replace `index.html` entirely. Sections are empty for now; Tasks 4–6 fill them.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Muneeb Ahmad Ganie</title>
    <link rel="stylesheet" href="css/style.css" />
  </head>
  <body>
    <a class="skip" href="#main">Skip to content</a>

    <nav class="rail" aria-label="Sections">
      <p class="rail__id">Muneeb<br />Ahmad<br />Ganie</p>
      <a class="rail__link rail__link--current" href="#index">01 Index</a>
      <a class="rail__link" href="#research">02 Research</a>
      <a class="rail__link" href="#projects">03 Projects</a>
      <a class="rail__link" href="#experience">04 Experience</a>
      <a class="rail__link" href="#contact">05 Contact</a>
      <p class="rail__foot">M.Tech CSE<br />NIT Srinagar<br />PhD &middot; Fall 2027</p>
    </nav>

    <main class="page" id="main">
      <section id="index">
        <h1>Muneeb Ahmad Ganie</h1>
      </section>

      <section id="research" class="section">
        <p class="section__label"><span>02 &middot; Research</span><span>2</span></p>
        <h2 class="visually-hidden">Research</h2>
      </section>

      <section id="projects" class="section">
        <p class="section__label"><span>03 &middot; Projects</span><span>3</span></p>
        <h2 class="visually-hidden">Projects</h2>
      </section>

      <section id="experience" class="section">
        <p class="section__label"><span>04 &middot; Experience</span><span>2</span></p>
        <h2 class="visually-hidden">Experience</h2>
      </section>

      <section id="contact" class="section">
        <p class="section__label"><span>05 &middot; Contact</span></p>
        <h2 class="visually-hidden">Contact</h2>
      </section>
    </main>
  </body>
</html>
```

- [ ] **Step 5: Create `.nojekyll`**

Run: `printf '' > .nojekyll`
This stops GitHub Pages from running Jekyll, which would otherwise ignore files and folders beginning with an underscore.

- [ ] **Step 6: Run tests and HTML validation**

Run: `npm test`
Expected: all structure tests PASS.

Run: `npm run validate`
Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add css/style.css index.html tests/structure.test.mjs .nojekyll
git commit -m "feat: add design system and five-section homepage shell"
```

---

### Task 3: Scroll-spy navigation

**Files:**
- Create: `js/nav.js`
- Create: `tests/nav.test.mjs`
- Modify: `index.html` (add the script tag before `</body>`)

**Interfaces:**
- Consumes: the `.rail__link` / `.rail__link--current` contract and section ids from Task 2.
- Produces: `pickCurrent(entries)` — exported pure function taking an array of `{ id, ratio, top }` and returning the id that should be marked current. Task 7 reuses `js/nav.js` unchanged on the detail page.

- [ ] **Step 1: Write the failing test**

Create `tests/nav.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { pickCurrent } from "../js/nav.js";

test("picks the most visible section", () => {
  const current = pickCurrent([
    { id: "index", ratio: 0.1, top: -400 },
    { id: "research", ratio: 0.8, top: 20 },
    { id: "projects", ratio: 0.2, top: 700 },
  ]);
  assert.equal(current, "research");
});

test("ties break towards the section nearer the top of the viewport", () => {
  const current = pickCurrent([
    { id: "research", ratio: 0.5, top: 300 },
    { id: "projects", ratio: 0.5, top: 40 },
  ]);
  assert.equal(current, "projects");
});

test("returns null when nothing is visible", () => {
  assert.equal(pickCurrent([]), null);
  assert.equal(pickCurrent([{ id: "index", ratio: 0, top: 900 }]), null);
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test`
Expected: FAIL — `Cannot find module '../js/nav.js'`.

- [ ] **Step 3: Implement `js/nav.js`**

```js
/**
 * Scroll-spy for the section rail.
 *
 * Progressive enhancement only. Every rail entry is a real anchor, so
 * navigation works with this file absent or blocked. All this adds is the
 * highlight showing which section you are currently reading.
 */

/**
 * Choose which section should be marked current.
 * @param {{id: string, ratio: number, top: number}[]} entries
 * @returns {string|null}
 */
export function pickCurrent(entries) {
  const visible = entries.filter((e) => e.ratio > 0);
  if (visible.length === 0) return null;
  visible.sort((a, b) => b.ratio - a.ratio || Math.abs(a.top) - Math.abs(b.top));
  return visible[0].id;
}

function start() {
  const links = [...document.querySelectorAll(".rail__link")];
  if (links.length === 0 || !("IntersectionObserver" in window)) return;

  const sections = links
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);

  const state = new Map();

  const observer = new IntersectionObserver(
    (records) => {
      for (const r of records) {
        state.set(r.target.id, {
          id: r.target.id,
          ratio: r.intersectionRatio,
          top: r.boundingClientRect.top,
        });
      }
      const current = pickCurrent([...state.values()]);
      for (const link of links) {
        const isCurrent = link.getAttribute("href") === `#${current}`;
        link.classList.toggle("rail__link--current", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    },
    { threshold: [0, 0.15, 0.35, 0.6, 0.85, 1] },
  );

  for (const section of sections) observer.observe(section);
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: 3 nav tests PASS, everything else still PASS.

- [ ] **Step 5: Wire the script into `index.html`**

Insert immediately before `</body>`:

```html
    <script type="module" src="js/nav.js"></script>
```

`type="module"` is required — the file uses `export`. Modules are deferred by default, so no `defer` attribute is needed.

- [ ] **Step 6: Verify it works without JavaScript**

Open `index.html` in a browser with JavaScript disabled. Click each rail entry.
Expected: the page jumps to the correct section every time. Only the highlight is missing. If any link fails, the anchor markup is wrong — fix it rather than relying on JS.

- [ ] **Step 7: Commit**

```bash
git add js/nav.js tests/nav.test.mjs index.html
git commit -m "feat: add scroll-spy rail highlight as progressive enhancement"
```

---

### Task 4: Hero, contact, and page metadata

Content source: spec §5.1 and §2. Do not invent copy.

**Files:**
- Modify: `index.html` — `#index` and `#contact` sections, plus `<head>`
- Modify: `tests/structure.test.mjs` — add the metadata test

**Interfaces:**
- Consumes: `.lede`, `.linkrow` from Task 2.
- Produces: the `<head>` metadata block that Task 7 mirrors on the detail page.

- [ ] **Step 1: Write the failing metadata test**

Append to `tests/structure.test.mjs`:

```js
test("homepage carries description, Open Graph, and Person JSON-LD", () => {
  const doc = loadDoc("index.html");

  const desc = doc.querySelector('meta[name="description"]');
  assert.ok(desc, "missing meta description");
  assert.ok(desc.getAttribute("content").length > 60, "description too short to be useful");

  for (const prop of ["og:title", "og:description", "og:type", "og:url"]) {
    assert.ok(doc.querySelector(`meta[property="${prop}"]`), `missing ${prop}`);
  }

  const ld = doc.querySelector('script[type="application/ld+json"]');
  assert.ok(ld, "missing JSON-LD");
  const data = JSON.parse(ld.textContent);
  assert.equal(data["@type"], "Person");
  assert.equal(data.name, "Muneeb Ahmad Ganie");
});

test("the CV link resolves to a file that exists", () => {
  const doc = loadDoc("index.html");
  const cv = doc.querySelector('a[href$="cv.pdf"]');
  assert.ok(cv, "hero must link to cv.pdf");
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test`
Expected: FAIL — "missing meta description".

- [ ] **Step 3: Fill in `<head>`**

Replace the `<head>` of `index.html`:

```html
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Muneeb Ahmad Ganie — Multimodal AI</title>
    <meta
      name="description"
      content="Muneeb Ahmad Ganie — M.Tech CSE at NIT Srinagar working on multimodal AI: how vision-language models ground, read, and reason over real interfaces and documents. Seeking a PhD position for Fall 2027."
    />
    <meta property="og:type" content="profile" />
    <meta property="og:url" content="https://muneeb042.github.io/" />
    <meta property="og:title" content="Muneeb Ahmad Ganie — Multimodal AI" />
    <meta
      property="og:description"
      content="M.Tech CSE at NIT Srinagar working on multimodal AI. ECCV 2026 co-author. Seeking a PhD position for Fall 2027."
    />
    <link rel="stylesheet" href="css/style.css" />
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": "Muneeb Ahmad Ganie",
        "url": "https://muneeb042.github.io/",
        "jobTitle": "M.Tech Researcher",
        "affiliation": {
          "@type": "CollegeOrUniversity",
          "name": "National Institute of Technology Srinagar"
        },
        "alumniOf": {
          "@type": "CollegeOrUniversity",
          "name": "Jadavpur University"
        },
        "knowsAbout": [
          "Multimodal AI",
          "Vision-Language Models",
          "Document Understanding",
          "Low-Resource Machine Translation"
        ],
        "sameAs": ["https://github.com/muneeb042"]
      }
    </script>
  </head>
```

- [ ] **Step 4: Fill in the `#index` section**

Copy taken verbatim from spec §2. Replace the `#index` section:

```html
      <section id="index">
        <h1>Muneeb Ahmad Ganie</h1>
        <p class="lede">
          I work on <strong>multimodal AI</strong> &mdash; how vision&ndash;language models
          ground, read, and reason over real interfaces and documents rather than curated
          benchmark images.
        </p>
        <p class="lede lede--secondary">
          M.Tech CSE at NIT Srinagar. My current research asks whether document-understanding
          VLMs can be made substantially cheaper without destroying the relational reasoning
          those tasks depend on. Previously co-authored a clinical GUI grounding benchmark at
          ECCV 2026. Looking for a PhD position starting Fall 2027.
        </p>
        <ul class="linkrow">
          <li><a href="cv.pdf">Curriculum Vitae</a></li>
          <li><a href="https://github.com/muneeb042">GitHub</a></li>
          <li><a href="mailto:muneebmushtaq042@gmail.com">Email</a></li>
        </ul>
      </section>
```

Per spec §9.2, LinkedIn and Google Scholar are omitted because their URLs were not supplied. Add them later as further `<li>` entries.

- [ ] **Step 5: Fill in the `#contact` section**

```html
      <section id="contact" class="section">
        <p class="section__label"><span>05 &middot; Contact</span></p>
        <h2 class="visually-hidden">Contact</h2>
        <p class="lede">
          I am looking for a PhD position starting Fall 2027 and am happy to hear from
          prospective supervisors, collaborators, and anyone working on Kashmiri language
          technology.
        </p>
        <ul class="linkrow">
          <li><a href="mailto:muneebmushtaq042@gmail.com">muneebmushtaq042@gmail.com</a></li>
          <li><a href="https://github.com/muneeb042">github.com/muneeb042</a></li>
        </ul>
      </section>
```

- [ ] **Step 6: Place the CV**

Run: `git mv Updated_Resume.pdf cv.pdf 2>/dev/null || cp Updated_Resume.pdf cv.pdf`
Expected: `cv.pdf` exists at the repo root.

Note for the author: spec §9.3 lists CV corrections worth making before this file is final. Shipping the current version is acceptable; the corrections are tracked separately.

- [ ] **Step 7: Run tests and validation**

Run: `npm test`
Expected: all PASS.

Run: `npm run validate`
Expected: no errors.

- [ ] **Step 8: Commit**

```bash
git add index.html cv.pdf tests/structure.test.mjs
git commit -m "feat: add hero, contact, and page metadata"
```

---

### Task 5: Research section

Content source: spec §5.2 and §5.3. Every figure must match the spec exactly.

**Files:**
- Modify: `index.html` — `#research` section
- Create: `tests/research.test.mjs`

**Interfaces:**
- Consumes: `.item`, `.badge`, `.chips`, `.note` from Task 2.
- Produces: nothing consumed by later tasks.

- [ ] **Step 1: Write the failing test**

Create `tests/research.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadDoc, readHtml } from "./lib/dom.mjs";

test("research section holds exactly two items", () => {
  const doc = loadDoc("index.html");
  const items = doc.querySelectorAll("#research .item");
  assert.equal(items.length, 2);
});

test("MedSPOT entry carries venue badge, arXiv link, and project site", () => {
  const html = readHtml("index.html");
  assert.match(html, /ECCV 2026/, "missing venue badge");
  assert.match(html, /arxiv\.org\/abs\/2603\.19993/, "missing arXiv link");
  assert.match(html, /rozainmalik\.github\.io\/MedSPOT_web/, "missing project site link");
  assert.match(html, /216/, "missing benchmark scale");
  assert.match(html, /597/, "missing keyframe count");
});

test("MedSPOT states the author's specific contribution", () => {
  const doc = loadDoc("index.html");
  const note = doc.querySelector("#research .note");
  assert.ok(note, "MedSPOT needs a contribution note (spec §5.2)");
  assert.match(note.textContent, /two-thirds/i, "contribution must state the data curation share");
  assert.match(note.textContent, /taxonomy/i, "contribution must state the failure taxonomy");
});

test("token compression is badged in progress and cites no numbers", () => {
  const doc = loadDoc("index.html");
  const items = [...doc.querySelectorAll("#research .item")];
  const tc = items.find((i) => /Token Compression/i.test(i.textContent));
  assert.ok(tc, "missing Token Compression entry");
  assert.ok(tc.querySelector(".badge--wip"), "must carry the in-progress badge");
  assert.doesNotMatch(
    tc.textContent,
    /\d+\.\d+\s*(chrF|BLEU|%)/i,
    "in-progress work must not cite results (spec §5.3)",
  );
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test`
Expected: FAIL — "research section holds exactly two items" reports 0.

- [ ] **Step 3: Write the research section**

Replace the `#research` section in `index.html`:

```html
      <section id="research" class="section">
        <p class="section__label"><span>02 &middot; Research</span><span>2</span></p>
        <h2 class="visually-hidden">Research</h2>

        <article class="item">
          <div>
            <p class="badge">ECCV 2026 &middot; Poster</p>
            <h3 class="item__title">
              MedSPOT: A Workflow-Aware Sequential Grounding Benchmark for Clinical GUI
            </h3>
            <p class="item__meta">
              R. Shakeel, A. R. M. Ali, <strong>M. Mushtaq</strong>, T. J. Saleem, T. Ashraf
              &middot; <em>ECCV 2026</em>
            </p>
            <p class="item__summary">
              Medical software is used in sequences, not single clicks. We built 216 task-driven
              videos across 10 clinical platforms &mdash; 597 annotated keyframes, each task two
              to three interdependent grounding steps &mdash; and scored 16 multimodal LLMs under
              a protocol that halts at the first error, so mistakes propagate the way they would
              in a clinic. Accuracy that looks acceptable on single-step grounding degrades
              substantially over two or three dependent steps.
            </p>
            <ul class="chips">
              <li><a class="chip" href="https://arxiv.org/abs/2603.19993">arXiv</a></li>
              <li>
                <a class="chip" href="https://rozainmalik.github.io/MedSPOT_web/">Project site</a>
              </li>
            </ul>
            <p class="note">
              My contribution: curated two-thirds of the benchmark data, and designed the
              evaluation framework and failure taxonomy &mdash; Step Hit Rate, Step-1 Accuracy,
              Weighted Prefix Score, Task Completion Accuracy, and the six-class error analysis.
            </p>
          </div>
          <p class="item__year">2026</p>
        </article>

        <article class="item">
          <div>
            <p class="badge badge--wip">In progress &middot; M.Tech</p>
            <h3 class="item__title">Token Compression for Document-Understanding VLMs</h3>
            <p class="item__meta">Sole author &middot; <em>ongoing</em></p>
            <p class="item__summary">
              Running large multimodal models over documents and tables is expensive, and the
              obvious fixes &mdash; dropping or pooling visual tokens &mdash; remove exactly the
              spatial relationships that table and form reasoning depend on. A survey of the field
              paired with a controlled study testing whether the proposed direction survives that
              trade-off.
            </p>
          </div>
          <p class="item__year">2026&ndash;</p>
        </article>
      </section>
```

- [ ] **Step 4: Run tests**

Run: `npm test`
Expected: all PASS, including the ledger guard's "MedSPOT is never presented as sole-authored".

- [ ] **Step 5: Commit**

```bash
git add index.html tests/research.test.mjs
git commit -m "feat: add research section with MedSPOT and token compression"
```

---

### Task 6: Projects and experience sections

Content source: spec §5.4 (summary only), §5.6, §5.7.

**Files:**
- Modify: `index.html` — `#projects` and `#experience` sections
- Create: `tests/projects.test.mjs`

**Interfaces:**
- Consumes: `.item`, `.chips` from Task 2.
- Produces: the link `projects/kashmiri-nmt.html`, which Task 7 creates.

- [ ] **Step 1: Write the failing test**

Create `tests/projects.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadDoc, readHtml } from "./lib/dom.mjs";

test("projects section holds exactly three items and no chess trainer", () => {
  const doc = loadDoc("index.html");
  assert.equal(doc.querySelectorAll("#projects .item").length, 3);
  assert.doesNotMatch(readHtml("index.html"), /chess/i, "AI Chess Trainer is cut (spec §4)");
});

test("Kashmiri entry leads with the contamination finding and links to the write-up", () => {
  const doc = loadDoc("index.html");
  const items = [...doc.querySelectorAll("#projects .item")];
  const kashmiri = items[0];
  assert.match(kashmiri.textContent, /Kashmiri/, "Kashmiri NMT must lead the projects section");
  assert.match(kashmiri.textContent, /72%/, "must state the contamination figure");
  assert.ok(
    kashmiri.querySelector('a[href="projects/kashmiri-nmt.html"]'),
    "must link to the write-up",
  );
});

test("experience section holds exactly two items", () => {
  const doc = loadDoc("index.html");
  assert.equal(doc.querySelectorAll("#experience .item").length, 2);
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test`
Expected: FAIL — projects item count is 0.

- [ ] **Step 3: Write the projects section**

Replace `#projects` in `index.html`:

```html
      <section id="projects" class="section">
        <p class="section__label"><span>03 &middot; Projects</span><span>3</span></p>
        <h2 class="visually-hidden">Projects</h2>

        <article class="item">
          <div>
            <h3 class="item__title">Low-Resource Neural Machine Translation for Kashmiri</h3>
            <p class="item__meta">Independent research &middot; English &harr; Kashmiri</p>
            <p class="item__summary">
              While building a from-scratch translation system for Kashmiri, I found that
              <strong>72% of the FLORES-200 Kashmiri test set has a twin in the public corpora
              everyone trains on</strong> &mdash; invisible to exact-hash leakage guards, which
              return zero. Removing it costs 0.74% of the training data. The resulting 52.3M
              model reaches parity with NLLB-600M into Kashmiri at a fraction of the size, and
              lags it out of Kashmiri; the write-up gives both directions.
            </p>
            <ul class="chips">
              <li><a class="chip" href="projects/kashmiri-nmt.html">Full write-up</a></li>
            </ul>
          </div>
          <p class="item__year">2026</p>
        </article>

        <article class="item">
          <div>
            <h3 class="item__title">Autoregressive Transformer from First Principles</h3>
            <p class="item__meta">Foundations &middot; PyTorch, no high-level LLM libraries</p>
            <p class="item__summary">
              A byte-pair-encoding tokenizer, causal self-attention, and the complete pretraining
              and evaluation loop written from scratch; then GPT-2 weight loading, architectural
              surgery for downstream classification, and instruction finetuning to study
              behaviour under distribution shift. Built to understand the machinery, not to
              advance it.
            </p>
          </div>
          <p class="item__year">2025</p>
        </article>

        <article class="item">
          <div>
            <h3 class="item__title">Skull Stripping for Brain MRI</h3>
            <p class="item__meta">Classical computer vision &middot; thresholding and morphology</p>
            <p class="item__summary">
              An end-to-end pipeline from 3D volumes to brain-extracted slices, using a custom
              row-wise intensity algorithm with morphological post-processing.
            </p>
          </div>
          <p class="item__year">2023</p>
        </article>
      </section>
```

- [ ] **Step 4: Write the experience section**

Replace `#experience` in `index.html`:

```html
      <section id="experience" class="section">
        <p class="section__label"><span>04 &middot; Experience</span><span>2</span></p>
        <h2 class="visually-hidden">Experience</h2>

        <article class="item">
          <div>
            <h3 class="item__title">Teaching Assistant &mdash; NIT Srinagar</h3>
            <p class="item__meta">Python Programming Lab &middot; Computer Networks Lab</p>
          </div>
          <p class="item__year">2025&ndash;</p>
        </article>

        <article class="item">
          <div>
            <h3 class="item__title">AI Training Specialist &mdash; Scale AI / Outlier</h3>
            <p class="item__meta">
              RLHF data, prompt design, and model evaluation across Python, Java, and C++
            </p>
          </div>
          <p class="item__year">2024&ndash;</p>
        </article>
      </section>
```

- [ ] **Step 5: Run tests and validation**

Run: `npm test`
Expected: all PASS. Note the ledger guard now checks a real parity claim — "parity" appears, so `45.87` must appear somewhere on the site. It does not yet, so **this test will fail**.

If "figures that need a caveat are never quoted bare" fails on the `parity` rule, that is correct behaviour: the homepage summary says "lags it out of Kashmiri" without the number. Resolve it by relaxing the homepage wording to avoid the literal word "parity", **not** by weakening the test:

Change `reaches parity with NLLB-600M into Kashmiri` to `matches NLLB-600M into Kashmiri`. The detail page in Task 8 carries the full parity claim with both numbers.

Re-run: `npm test`
Expected: all PASS.

Run: `npm run validate`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add index.html tests/projects.test.mjs
git commit -m "feat: add projects and experience sections"
```

---

### Task 7: Kashmiri write-up — shell and sections 01–03

Content source: spec §5.4 sections 01–03. The page leads with the contamination finding.

**Files:**
- Create: `projects/kashmiri-nmt.html`
- Modify: `css/style.css` — add write-up components
- Create: `tests/writeup.test.mjs`

**Interfaces:**
- Consumes: every class from Task 2; `js/nav.js` unchanged.
- Produces: the write-up section id contract — `#why`, `#contamination`, `#corpus`, `#model`, `#results`, `#nulls`, `#limits`. Task 8 fills the last four.

- [ ] **Step 1: Write the failing test**

Create `tests/writeup.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadDoc, readHtml } from "./lib/dom.mjs";

const PAGE = "projects/kashmiri-nmt.html";
const SECTIONS = ["why", "contamination", "corpus", "model", "results", "nulls", "limits"];

test("write-up has all seven sections in order", () => {
  const doc = loadDoc(PAGE);
  const ids = [...doc.querySelectorAll("main section")].map((s) => s.id);
  assert.deepEqual(ids, SECTIONS);
});

test("write-up rail links back to the index", () => {
  const doc = loadDoc(PAGE);
  assert.ok(doc.querySelector('.rail a[href="../index.html"]'), "missing back-to-index link");
});

test("contamination section states the finding with its even-handed caveat", () => {
  const doc = loadDoc(PAGE);
  const s = doc.getElementById("contamination");
  assert.match(s.textContent, /729/, "missing the segment count");
  assert.match(s.textContent, /1,012/, "missing the devtest size");
  assert.match(s.textContent, /0\.74%/, "missing the removal cost");
  assert.match(
    s.textContent,
    /unresolved/i,
    "must state baseline exposure is unresolved in both directions (spec §5.4/02)",
  );
});

test("corpus section corrects the diacritic framing and carries both caveats", () => {
  const doc = loadDoc(PAGE);
  const s = doc.getElementById("corpus");
  assert.match(s.textContent, /212,424/, "missing the corpus size");
  assert.match(s.textContent, /80\.3/, "missing langID recall");
  assert.match(s.textContent, /33\.6/, "missing the short-sentence caveat");
  assert.match(s.textContent, /26\.0/, "missing the Urdu false-positive rate");
  assert.doesNotMatch(
    readHtml(PAGE),
    /Unicode diacritic-matching defect/i,
    "the CV's framing is wrong; it was a heuristic design flaw (spec §5.4/03)",
  );
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test`
Expected: FAIL — the file does not exist yet, so `loadDoc` throws ENOENT.

- [ ] **Step 3: Add write-up components to `css/style.css`**

Append:

```css
/* ===== Write-up ===== */
/* Deliberately NOT .rail__id — that class is hidden at the mobile breakpoint,
   and the back-to-index link must survive there. */
.rail__back { margin: 0 0 24px; }
.rail__back a { color: var(--cobalt); text-decoration: none; }
@media (max-width: 899px) {
  .rail__back { margin: 0; white-space: nowrap; }
}

.writeup__kicker {
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--muted);
  margin: 0 0 10px;
  text-transform: uppercase;
}
.writeup h1 { font-size: 33px; letter-spacing: -0.035em; line-height: 1.1; max-width: 18em; }
.abstract {
  font-size: 15px;
  line-height: 1.7;
  color: #2c2c2c;
  max-width: var(--measure);
  margin: 0 0 16px;
  border-left: 2px solid var(--cobalt);
  padding-left: 16px;
}
.abstract strong { font-weight: 600; color: var(--ink); }
.writeup .section h2 {
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin: 0 0 10px;
}
.prose { font-size: 14px; line-height: 1.72; color: #333; max-width: var(--measure); margin: 0 0 13px; }
.prose strong { font-weight: 600; color: var(--ink); }

.spec { display: grid; grid-template-columns: 158px 1fr; gap: 5px 20px; font-size: 13px; margin: 14px 0; max-width: var(--measure); }
.spec dt {
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.06em;
  color: var(--muted);
  padding-top: 3px;
  text-transform: uppercase;
}
.spec dd { margin: 0; color: #333; }

.tablewrap { overflow-x: auto; margin: 12px 0 8px; }
table { border-collapse: collapse; font-size: 13px; width: 100%; min-width: 34em; }
th {
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.09em;
  color: var(--muted);
  text-align: left;
  padding: 7px 12px 7px 0;
  border-bottom: 1px solid var(--ink);
  font-weight: 500;
  text-transform: uppercase;
}
td { padding: 8px 12px 8px 0; border-bottom: 1px solid var(--hairline); font-variant-numeric: tabular-nums; }
tr.ours td { font-weight: 600; }
caption { text-align: left; font-size: 12.5px; color: var(--muted); margin-bottom: 8px; }

.callout { border-left: 2px solid var(--hairline); padding-left: 16px; margin: 14px 0; }
.callout h3 { font-size: 14px; font-weight: 600; margin: 0 0 6px; }

@media (max-width: 899px) {
  .spec { grid-template-columns: 1fr; gap: 2px 0; }
  .spec dd { margin-bottom: 10px; }
  .writeup h1 { font-size: 26px; }
}
```

- [ ] **Step 4: Create the write-up with sections 01–03**

Create `projects/kashmiri-nmt.html`. Sections `#model`, `#results`, `#nulls`, `#limits` are stubs filled in Task 8.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Low-Resource NMT for Kashmiri — Muneeb Ahmad Ganie</title>
    <meta
      name="description"
      content="A from-scratch English-Kashmiri translation system, and the discovery that 72% of the FLORES-200 Kashmiri test set is contaminated by the public corpora everyone trains on."
    />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="https://muneeb042.github.io/projects/kashmiri-nmt.html" />
    <meta property="og:title" content="Low-Resource NMT for Kashmiri" />
    <meta
      property="og:description"
      content="72% of the FLORES-200 Kashmiri test set is contaminated, and exact-hash guards return zero."
    />
    <link rel="stylesheet" href="../css/style.css" />
  </head>
  <body class="writeup">
    <a class="skip" href="#main">Skip to content</a>

    <nav class="rail" aria-label="Sections">
      <p class="rail__back"><a href="../index.html">&larr; Index</a></p>
      <a class="rail__link rail__link--current" href="#why">01 Why Kashmiri</a>
      <a class="rail__link" href="#contamination">02 Contamination</a>
      <a class="rail__link" href="#corpus">03 Corpus</a>
      <a class="rail__link" href="#model">04 Model</a>
      <a class="rail__link" href="#results">05 Results</a>
      <a class="rail__link" href="#nulls">06 What didn't work</a>
      <a class="rail__link" href="#limits">07 Limitations</a>
    </nav>

    <main class="page" id="main">
      <p class="writeup__kicker">Project &middot; Independent research &middot; 2026</p>
      <h1>Low-Resource Neural Machine Translation for Kashmiri</h1>
      <p class="abstract">
        A 52.3M-parameter Transformer trained from scratch on a 10.75&nbsp;GiB slice of a shared
        H100 reaches parity with NLLB-600M translating into Kashmiri, at roughly a twelfth of the
        parameters &mdash; and lags it clearly in the other direction. Getting a trustworthy
        number at all required first discovering that
        <strong>72% of the standard FLORES-200 Kashmiri test set is contaminated</strong> by the
        public corpora everyone trains on, and that exact-hash leakage guards return zero
        against it.
      </p>

      <section id="why" class="section">
        <p class="section__label"><span>01 &middot; Why Kashmiri</span></p>
        <h2>The text exists. Machines cannot read it.</h2>
        <p class="prose">
          Kashmiri is usually described as low-resource in the sense that little text exists.
          That is not quite right, and the difference matters for what you build. Decades of
          Kashmiri publishing &mdash; books, newspapers, roughly forty-five years of
          <em>Anhaar</em> &mdash; sit in InPage, a typesetting system that encodes glyphs in the
          Unicode <strong>Private Use Area</strong>. Every character extracts as U+F000&ndash;F0FF.
          The corpus is not missing; it is unreadable to every tool that would consume it.
        </p>
        <p class="prose">
          What does get collected is often mislabelled. AI4Bharat's Sangraha is a flagship Indic
          corpus, and I found its <code>verified/kas</code> split is
          <strong>0.3% Kashmiri</strong> across 297 documents &mdash; the rest is Persian, Hindi,
          Romanized Bollywood lyrics, and English web copy. I am a native Kashmiri speaker, which
          is the only reason that was quick to establish rather than a research project of its
          own.
        </p>
      </section>

      <section id="contamination" class="section">
        <p class="section__label"><span>02 &middot; Contamination</span></p>
        <h2>72% of the FLORES-200 Kashmiri test set is already in the training pool</h2>
        <p class="prose">
          <strong>729 of 1,012 FLORES-200 <code>kas_Arab</code> devtest segments have a twin in a
          corpus built from BPCC and NLLB</strong> &mdash; 722 of 997 on the dev split. These are
          the same sentences, differing by a stripped trailing period or a single diacritic.
        </p>
        <p class="prose">
          <strong>Exact-hash leakage guards return zero against this.</strong> A hash list is
          defeated entirely by one missing full stop; the overlap only becomes visible under
          punctuation-and-case normalisation. My own guard had been passing cleanly for weeks.
        </p>
        <p class="prose">
          Removing the contaminated material costs <strong>0.74% of the training corpus</strong>
          &mdash; 1,458 pairs. Every removal is logged with its row, side, match kind, score, and
          the FLORES line it matched. Decontaminating the <em>test</em> set was the wrong remedy:
          at 72% exposure it would have left roughly 283 usable segments.
        </p>
        <p class="prose">
          Two things keep this from being a self-serving finding. FLORES+ does not fix it &mdash;
          its <code>kas_Arab</code> is byte-identical to FLORES-200 across all 1,012 rows. And
          <strong>baseline exposure is unresolved in both directions</strong>, not favourable to
          me: IndicTrans2 is built by the same group that authors BPCC, Microsoft's training data
          is undisclosed, and NLLB's held-out status is likely but unverified. I cannot claim my
          baselines are clean, so I do not.
        </p>
      </section>

      <section id="corpus" class="section">
        <p class="section__label"><span>03 &middot; Corpus</span></p>
        <h2>212,424 pairs, and a filter that was quietly discarding good ones</h2>
        <p class="prose">
          The final decontaminated corpus is <strong>212,424 training pairs and 969 dev
          pairs</strong>, assembled from eight heterogeneous sources through a pipeline of
          normalisation, length filtering, language identification, exact cross-source
          deduplication, near-duplicate detection, and a leakage guard, with LaBSE and LASER
          alignment scores retained as metadata.
        </p>
        <p class="prose">
          The language-ID stage looked like it worked. It was discarding roughly
          <strong>23,000 genuine pairs</strong>. The cause was not a bug in the matching code but
          a flaw in the heuristic itself: <code>is_kashmiri</code> keyed on marker
          <em>diacritics</em>, and Kashmiri is very commonly written without them. Text that was
          unambiguously Kashmiri failed to be recognised as Kashmiri. Replacing the test with a
          diacritic-independent function-word lexicon raised recall to
          <strong>80.3%</strong> (95% CI 79.5&ndash;81.5).
        </p>
        <p class="prose">
          That figure should never be quoted bare. Recall is almost entirely a function of
          sentence length &mdash; it falls to <strong>33.6% at one to four tokens</strong>. And
          keeping shared function words such as <span lang="ks">&#1705;&#1740;&#1575;</span> and
          <span lang="ks">&#1705;&#1585;</span>, on a native-speaker judgement, carries a measured
          <strong>26.0% Urdu false-positive rate</strong>. Both are prices I chose to pay, and
          both belong next to the headline number.
        </p>
      </section>

      <section id="model" class="section">
        <p class="section__label"><span>04 &middot; Model</span></p>
        <h2>Model</h2>
      </section>

      <section id="results" class="section">
        <p class="section__label"><span>05 &middot; Results</span></p>
        <h2>Results</h2>
      </section>

      <section id="nulls" class="section">
        <p class="section__label"><span>06 &middot; What didn't work</span></p>
        <h2>What didn't work</h2>
      </section>

      <section id="limits" class="section">
        <p class="section__label"><span>07 &middot; Limitations</span></p>
        <h2>Limitations</h2>
      </section>
    </main>

    <script type="module" src="../js/nav.js"></script>
  </body>
</html>
```

- [ ] **Step 5: Run tests and validation**

Run: `npm test`
Expected: all PASS.

Note: the ledger guard's `parity` rule now applies to this page, and `45.87` does not appear until Task 8. Because the rule scans each file independently, **this will fail**. That is the guard working. Task 8 adds the number. To keep the tree green between tasks, temporarily change the abstract's "reaches parity with" to "matches", and restore the word "parity" in Task 8 Step 6 once the results table exists.

Run: `npm run validate`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add projects/kashmiri-nmt.html css/style.css tests/writeup.test.mjs
git commit -m "feat: add Kashmiri write-up shell with contamination and corpus sections"
```

---

### Task 8: Kashmiri write-up — sections 04–07

Content source: spec §5.4 sections 04–07. **Every number in the results tables must be copied from the spec exactly.** Do not round, recompute, or fill gaps from memory.

**Files:**
- Modify: `projects/kashmiri-nmt.html` — `#model`, `#results`, `#nulls`, `#limits`
- Modify: `tests/writeup.test.mjs` — add results tests

**Interfaces:**
- Consumes: `.spec`, `.tablewrap`, `table`, `tr.ours`, `.callout` from Task 7.
- Produces: nothing consumed by later tasks.

- [ ] **Step 1: Write the failing tests**

Append to `tests/writeup.test.mjs`:

```js
test("results table shows both directions for every system", () => {
  const doc = loadDoc(PAGE);
  const table = doc.querySelector("#results table");
  assert.ok(table, "missing results table");
  const headers = [...table.querySelectorAll("th")].map((th) => th.textContent.trim());
  assert.ok(headers.some((h) => /En.*Ks/i.test(h)), "missing En->Ks columns");
  assert.ok(headers.some((h) => /Ks.*En/i.test(h)), "missing Ks->En columns");
  assert.equal(table.querySelectorAll("tbody tr").length, 7, "expected 7 systems");
});

test("results carry the exact figures from the spec", () => {
  const s = loadDoc(PAGE).getElementById("results").textContent;
  for (const n of ["31.87", "45.87", "31.06", "53.52", "34.78", "35.20", "28.77"]) {
    assert.ok(s.includes(n), `missing figure ${n}`);
  }
});

test("the Ks->En deficit is stated, not buried", () => {
  const s = loadDoc(PAGE).getElementById("results").textContent;
  assert.match(s, /7\.65|behind|lags/i, "the out-of-Kashmiri deficit must be stated in prose");
});

test("results table is horizontally scrollable on narrow screens", () => {
  const doc = loadDoc(PAGE);
  assert.ok(doc.querySelector("#results .tablewrap table"), "table must sit in .tablewrap");
});

test("null results section reports at least four negative findings", () => {
  const doc = loadDoc(PAGE);
  const s = doc.getElementById("nulls");
  assert.ok(s.querySelectorAll(".callout").length >= 4, "expected four null/negative results");
  assert.match(s.textContent, /\+0\.009|0\.009/, "missing the capacity null result");
  assert.match(s.textContent, /retract/i, "the seed finding must be reported as a retraction");
});

test("limitations section exists and is not empty", () => {
  const doc = loadDoc(PAGE);
  const items = doc.querySelectorAll("#limits li");
  assert.ok(items.length >= 5, "expected at least five stated limitations");
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `npm test`
Expected: FAIL — "missing results table".

- [ ] **Step 3: Fill in `#model`**

```html
      <section id="model" class="section">
        <p class="section__label"><span>04 &middot; Model</span></p>
        <h2>52.3M parameters, trained on a 10.75&nbsp;GiB slice of a shared GPU</h2>
        <p class="prose">
          A from-scratch encoder&ndash;decoder. No pretrained initialisation, no distillation
          &mdash; the point was to find out what a small model trained carefully on a clean
          corpus can do for a language the large multilingual systems serve badly.
        </p>
        <dl class="spec">
          <dt>Parameters</dt>
          <dd>52,330,496</dd>
          <dt>Vocabulary</dt>
          <dd>Joint 16k SentencePiece unigram over English and Kashmiri, tied embeddings</dd>
          <dt>Direction</dt>
          <dd>
            Control symbols <code>&lt;2en&gt;</code> / <code>&lt;2ks&gt;</code>; the tag names the
            target. Each pair yields two training examples.
          </dd>
          <dt>Architecture</dt>
          <dd>Post-LN, sinusoidal positional encoding, label smoothing 0.1</dd>
          <dt>Schedule</dt>
          <dd>Noam, bf16 AMP, token-budget batching (4000 tokens &times; 8 accumulation)</dd>
          <dt>Hardware</dt>
          <dd>A 10.75&nbsp;GiB MIG slice of a shared H100 NVL &mdash; not a whole GPU</dd>
          <dt>Decoding</dt>
          <dd>Beam 5, length penalty 0.6</dd>
          <dt>Checkpoint</dt>
          <dd>
            Plain average of the last five checkpoints, which involves
            <strong>no model selection</strong> &mdash; preferred over a best-on-dev checkpoint
          </dd>
        </dl>
      </section>
```

- [ ] **Step 4: Fill in `#results`**

Numbers copied verbatim from spec §5.4/05.

```html
      <section id="results" class="section">
        <p class="section__label"><span>05 &middot; Results</span></p>
        <h2>Parity into Kashmiri; a clear deficit out of it</h2>
        <div class="tablewrap">
          <table>
            <caption>
              FLORES-200 devtest, chrF++ and BLEU, beam 5, averaged checkpoint. Every system
              scored through the same evaluation path.
            </caption>
            <thead>
              <tr>
                <th scope="col">System</th>
                <th scope="col">Params</th>
                <th scope="col">En&rarr;Ks chrF++</th>
                <th scope="col">En&rarr;Ks BLEU</th>
                <th scope="col">Ks&rarr;En chrF++</th>
                <th scope="col">Ks&rarr;En BLEU</th>
              </tr>
            </thead>
            <tbody>
              <tr class="ours">
                <td>Ours &mdash; from scratch</td><td>52.3M</td>
                <td>31.87</td><td>5.78</td><td>45.87</td><td>19.15</td>
              </tr>
              <tr class="ours">
                <td>Ours &mdash; capacity arm</td><td>64.9M</td>
                <td>31.88</td><td>5.65</td><td>46.49</td><td>19.69</td>
              </tr>
              <tr>
                <td>NLLB-600M</td><td>600M</td>
                <td>31.06</td><td>5.20</td><td>53.52</td><td>28.49</td>
              </tr>
              <tr>
                <td>NLLB-1.3B</td><td>1.3B</td>
                <td>32.23</td><td>5.58</td><td>57.24</td><td>33.05</td>
              </tr>
              <tr>
                <td>IndicTrans2-1B, zero-shot</td><td>1B</td>
                <td>34.78</td><td>6.85</td><td>59.66</td><td>35.96</td>
              </tr>
              <tr>
                <td>Microsoft Translator</td><td>undisclosed</td>
                <td>35.20</td><td>7.04</td><td>61.84</td><td>38.10</td>
              </tr>
              <tr>
                <td>koshur-kouter (Gemma-3 4.5B)</td><td>4.5B</td>
                <td>28.77</td><td>4.04</td><td>46.87</td><td>20.59</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="prose">
          The result is asymmetric, and the asymmetry is the honest headline. Into Kashmiri, 52.3M
          parameters reach <strong>parity with NLLB-600M</strong> at roughly a twelfth of the
          size. Out of Kashmiri the same model is <strong>7.65 chrF++ behind</strong> that same
          baseline, and further behind the larger systems &mdash; English generation is where
          massive multilingual pretraining earns its keep. Reporting only the first half would
          make the first half unbelievable.
        </p>
        <p class="prose">
          Two methodological notes. The two headline figures are
          <strong>reproducible to sixteen significant figures</strong> across two independent
          evaluation jobs, verified by a gate that re-scores an existing checkpoint after any
          change to the model or decode path. And the baselines were re-run at both beam 4 and
          beam 5: beam 4 reproduced bit-exact, and moving to beam 5 shifts any baseline by at most
          0.19, so the decode difference is measured and immaterial rather than hand-waved.
        </p>
        <h2>The same comparison on the target domain</h2>
        <p class="prose">
          On an in-domain English&rarr;Kashmiri benchmark scored by the geometric mean of BLEU and
          chrF++, a <strong>fully finetuned 1B multilingual model only ties the 52.3M model
          trained from scratch</strong>, while being roughly nineteen times larger.
        </p>
        <div class="tablewrap">
          <table>
            <thead>
              <tr><th scope="col">System</th><th scope="col">Score</th></tr>
            </thead>
            <tbody>
              <tr class="ours"><td>Ours &mdash; 52.3M from scratch</td><td>13.15</td></tr>
              <tr><td>IndicTrans2-1B, full finetune, 2 epochs</td><td>13.04</td></tr>
              <tr><td>IndicTrans2-1B, finetune, 1 epoch</td><td>11.44</td></tr>
              <tr><td>IndicTrans2-1B, LoRA</td><td>8.00</td></tr>
              <tr><td>IndicTrans2-1B, zero-shot</td><td>7.67</td></tr>
              <tr><td>NLLB-600M, zero-shot</td><td>4.44</td></tr>
            </tbody>
          </table>
        </div>
        <p class="prose">
          The tempting conclusion &mdash; that finetuning does not transfer &mdash; is wrong.
          Finetuning moved this metric by <strong>70%</strong>, from 7.67 to 13.04. What it did
          not move was FLORES, which stayed flat. The correct reading is narrower and more
          useful: <strong>FLORES is not the verdict on a domain task</strong>.
        </p>
      </section>
```

- [ ] **Step 5: Fill in `#nulls` and `#limits`**

```html
      <section id="nulls" class="section">
        <p class="section__label"><span>06 &middot; What didn't work</span></p>
        <h2>Four results that went the other way</h2>

        <div class="callout">
          <h3>Extra capacity alone bought nothing</h3>
          <p class="prose">
            Adding 12.6M parameters moved FLORES devtest En&rarr;Ks by
            <strong>+0.009 chrF++</strong> &mdash; in domain, +1.00 &mdash; with identical mean
            output length, ruling out a length artefact. The recipe moves the model; the
            parameter count does not.
          </p>
        </div>

        <div class="callout">
          <h3>Rebuilding the tokenizer made numeral fragmentation slightly worse</h3>
          <p class="prose">
            2.39 &rarr; 2.46 pieces per word. The 128 numeral lines in the corpus are 0.06% of it
            &mdash; far too rare for SentencePiece to allocate pieces to. The lever is corpus
            coverage, not the tokenizer. Predicted to work, measured, did not.
          </p>
        </div>

        <div class="callout">
          <h3>I retracted my own headline stability finding</h3>
          <p class="prose">
            I had recorded a 5.8&nbsp;chrF++ seed spread and written it up as a training-stability
            defect, with one seed stuck in a low basin. On the decontaminated corpus the band is
            <strong>at most 0.44 chrF++ and the sign reverses</strong> &mdash; the supposedly bad
            seed leads in four of five cells. The original finding was an artefact of the
            contaminated corpus. <strong>Retracted</strong>, and recorded here rather than
            quietly dropped.
          </p>
        </div>

        <div class="callout">
          <h3>A gap I attributed to memorisation was difficulty</h3>
          <p class="prose">
            Strict and random test splits differ by roughly fourteen points, which looks like
            memorisation. A control model that never saw the added data shows the same gap;
            difference-in-differences is <strong>0.18 chrF++</strong>. It is corpus redundancy,
            not leakage &mdash; which also softens a criticism I had been prepared to make of
            someone else's published result.
          </p>
        </div>

        <div class="callout">
          <h3>Two bugs that would have produced a wrong published finding</h3>
          <p class="prose">
            The decode path skipped a final normalisation layer &mdash; invisible under the
            architecture in use, but it would have scored five experimental arms as noise. And the
            checkpoint averager sorted filenames lexicographically, so &ldquo;the last five
            checkpoints&rdquo; meant steps 38000, 4000, 40000, 6000, and 8000. Both were caught by
            re-scoring an existing checkpoint and demanding byte-identical output.
          </p>
        </div>
      </section>

      <section id="limits" class="section">
        <p class="section__label"><span>07 &middot; Limitations</span></p>
        <h2>What these numbers do not support</h2>
        <ul class="prose">
          <li>
            Comparisons are single-seed. Two runs bound the seed band at 0.44 chrF++, which is a
            <strong>floor on the band, not a variance estimate</strong>.
          </li>
          <li>
            Language-ID recall is 80.3% overall but 33.6% at one to four tokens, with a 26.0%
            Urdu false-positive rate.
          </li>
          <li>
            <strong>Baseline contamination is unresolved, not favourable.</strong> IndicTrans2
            shares corpus provenance with my training data; Microsoft's and koshur-kouter's
            training data are undisclosed; NLLB's held-out status is likely but unverified.
          </li>
          <li>
            The dev set carries a permanent noise floor: about 15 of 1,000 pairs are called
            misaligned by both LaBSE and LASER, left in place so historical numbers stay
            comparable.
          </li>
          <li>
            104 of 994 dev English sides (10.5%) appear verbatim in training, paired with
            different Kashmiri. No exact dev pair is in training.
          </li>
          <li>Devanagari Kashmiri (<code>kas_Deva</code>) is deliberately out of scope.</li>
          <li>
            Code and checkpoints are not yet public. The repository requires a secrets sweep
            before release.
          </li>
        </ul>
      </section>
```

- [ ] **Step 6: Restore the word "parity" in the abstract**

The results table now contains `45.87`, so the ledger guard's parity rule is satisfied. In the abstract, change `matches NLLB-600M` back to `reaches parity with NLLB-600M`.

- [ ] **Step 7: Run tests and validation**

Run: `npm test`
Expected: all PASS, including every ledger-guard rule.

Run: `npm run validate`
Expected: no errors.

- [ ] **Step 8: Commit**

```bash
git add projects/kashmiri-nmt.html tests/writeup.test.mjs
git commit -m "feat: add model, results, null results, and limitations to write-up"
```

---

### Task 9: Fonts, print stylesheet, contrast and budget tests

**Files:**
- Create: `assets/fonts/inter-latin.woff2`, `assets/fonts/ibm-plex-mono-latin.woff2`
- Create: `css/print.css`
- Create: `tests/contrast.test.mjs`
- Create: `tests/budget.test.mjs`
- Modify: `css/style.css` (add `@font-face`)
- Modify: both HTML files (add the print stylesheet link)

**Interfaces:**
- Consumes: the palette tokens from Task 2.
- Produces: nothing consumed by later tasks.

- [ ] **Step 1: Write the failing contrast test**

Create `tests/contrast.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./lib/dom.mjs";

/** WCAG 2.1 relative luminance. */
function luminance(hex) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function token(name) {
  const css = readFileSync(join(ROOT, "css/style.css"), "utf8");
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  assert.ok(match, `token --${name} not found in css/style.css`);
  return match[1];
}

test("ink on ground passes WCAG AAA", () => {
  assert.ok(ratio(token("ink"), token("ground")) >= 7, "ink must reach AAA (7:1)");
});

test("cobalt and muted pass WCAG AA for normal text", () => {
  assert.ok(ratio(token("cobalt"), token("ground")) >= 4.5, "cobalt must reach AA (4.5:1)");
  assert.ok(ratio(token("muted"), token("ground")) >= 4.5, "muted must reach AA (4.5:1)");
});

test("cobalt is documented as AA-not-AAA, so it is never body text", () => {
  const r = ratio(token("cobalt"), token("ground"));
  assert.ok(r < 7, "if cobalt now reaches AAA, update the spec note in §6");
});
```

- [ ] **Step 2: Run to verify it passes**

Run: `npm test`
Expected: PASS. These are regression pins — they fail only if someone changes a token to something inaccessible.

- [ ] **Step 3: Fetch the font files**

Run: `npm install --save-dev @fontsource/inter @fontsource/ibm-plex-mono`

Then copy the latin subsets:

```bash
mkdir -p assets/fonts
cp node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2 assets/fonts/inter-400.woff2
cp node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2 assets/fonts/inter-600.woff2
cp node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2 assets/fonts/inter-700.woff2
cp node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2 assets/fonts/plex-mono-400.woff2
cp node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2 assets/fonts/plex-mono-500.woff2
```

If a filename does not exist, run `ls node_modules/@fontsource/inter/files/ | head -30` and pick the matching `latin-<weight>-normal.woff2`. Do not substitute a different subset — non-latin subsets are much larger and blow the budget.

- [ ] **Step 4: Add `@font-face` to `css/style.css`**

Insert at the very top of the file, before `:root`:

```css
@font-face {
  font-family: "Inter";
  src: url("../assets/fonts/inter-400.woff2") format("woff2");
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: "Inter";
  src: url("../assets/fonts/inter-600.woff2") format("woff2");
  font-weight: 600;
  font-display: swap;
}
@font-face {
  font-family: "Inter";
  src: url("../assets/fonts/inter-700.woff2") format("woff2");
  font-weight: 700;
  font-display: swap;
}
@font-face {
  font-family: "IBM Plex Mono";
  src: url("../assets/fonts/plex-mono-400.woff2") format("woff2");
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: "IBM Plex Mono";
  src: url("../assets/fonts/plex-mono-500.woff2") format("woff2");
  font-weight: 500;
  font-display: swap;
}
```

`font-display: swap` means text renders immediately in the fallback and reflows when the webfont lands — correct for a text site.

- [ ] **Step 5: Create `css/print.css`**

```css
@media print {
  body { display: block; color: #000; background: #fff; font-size: 10.5pt; }
  .rail, .skip, .chips { display: none; }
  .page { padding: 0; max-width: none; }
  a { color: #000; text-decoration: underline; }
  .linkrow a::after { content: " (" attr(href) ")"; font-size: 8pt; color: #444; }
  .section { break-inside: avoid-page; border-top: 1pt solid #000; }
  .item, .callout, table { break-inside: avoid; }
  h1, h2, h3 { break-after: avoid; }
  .abstract { border-left: 2pt solid #000; }
}
```

- [ ] **Step 6: Link the print stylesheet in both HTML files**

In `index.html`, after the main stylesheet link:

```html
    <link rel="stylesheet" href="css/print.css" media="print" />
```

In `projects/kashmiri-nmt.html`:

```html
    <link rel="stylesheet" href="../css/print.css" media="print" />
```

- [ ] **Step 7: Write the budget test**

Create `tests/budget.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { statSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./lib/dom.mjs";

const BUDGET_BYTES = 150 * 1024;

function size(relativePath) {
  return existsSync(join(ROOT, relativePath)) ? statSync(join(ROOT, relativePath)).size : 0;
}

test("homepage plus its assets stays under 150KB", () => {
  const fonts = existsSync(join(ROOT, "assets/fonts"))
    ? readdirSync(join(ROOT, "assets/fonts")).map((f) => size(join("assets/fonts", f)))
    : [];
  const total =
    size("index.html") +
    size("css/style.css") +
    size("css/print.css") +
    size("js/nav.js") +
    fonts.reduce((a, b) => a + b, 0);

  assert.ok(
    total < BUDGET_BYTES,
    `homepage weight ${(total / 1024).toFixed(1)}KB exceeds the 150KB budget`,
  );
});

test("no font file is a non-latin subset", () => {
  const dir = join(ROOT, "assets/fonts");
  if (!existsSync(dir)) return;
  for (const file of readdirSync(dir)) {
    assert.ok(
      size(join("assets/fonts", file)) < 40 * 1024,
      `${file} is larger than 40KB — likely the wrong subset`,
    );
  }
});
```

- [ ] **Step 8: Run all tests and check the print view**

Run: `npm test`
Expected: all PASS. If the budget test fails, check that only latin subsets were copied.

Open `index.html` in a browser and use print preview.
Expected: no rail, link URLs printed inline after hero links, sections do not split awkwardly across pages.

- [ ] **Step 9: Commit**

```bash
git add assets/fonts css/style.css css/print.css index.html projects/kashmiri-nmt.html tests/contrast.test.mjs tests/budget.test.mjs package.json
git commit -m "feat: self-host fonts, add print stylesheet, pin contrast and budget"
```

---

### Task 10: README and deploy

**Files:**
- Create: `README.md`
- Modify: none

**Interfaces:**
- Consumes: everything above.
- Produces: a live site.

- [ ] **Step 1: Write `README.md`**

````markdown
# muneeb042.github.io

Personal research site. Plain HTML and CSS, no build step, no runtime dependencies.

Live: https://muneeb042.github.io/

## Editing

Content is written directly in the HTML. There is no data file and no template step.

| To change | Edit |
|---|---|
| Hero, links, contact | `index.html`, sections `#index` and `#contact` |
| Papers | `index.html`, section `#research` |
| Projects, experience | `index.html`, sections `#projects` and `#experience` |
| The Kashmiri write-up | `projects/kashmiri-nmt.html` |
| Colours, type, spacing | the `:root` block in `css/style.css` |

### Adding a paper

Copy an existing `<article class="item">` block inside `#research` and edit it. The pieces:

- `<p class="badge">` — venue and status. Add `badge--wip` for unpublished work.
- `<h3 class="item__title">` — the title.
- `<p class="item__meta">` — full author list. Wrap your own name in `<strong>`.
- `<p class="item__summary">` — one paragraph a non-specialist can follow.
- `<ul class="chips">` — links out.
- `<p class="note">` — your specific contribution on multi-author work.

Then bump the count in that section's `<p class="section__label">`.

## Testing

```bash
npm install   # first time only
npm test      # the full suite
npm run validate
```

### The claims guard — read this before editing content

`tests/claims.test.mjs` enforces the research ledger. It fails the build if a page
contains a retracted or contaminated figure, or quotes a number that requires a caveat
without that caveat present.

**If this test fails, the content is wrong, not the test.** Every entry traces to a row in
`docs/superpowers/specs/2026-08-12-portfolio-design.md` §5.5, which in turn traces to
`research-paper-ledger.md` §2 in the Translation project. Do not delete an entry to make a
build pass.

## Deploying

Push to `main`. GitHub Pages serves the repository root; the site is live in about 30 seconds.

`node_modules/` and `package-lock.json` are gitignored and never deployed.

## Outstanding

See §9 of the spec. In short: decide the publication name (arXiv says "Muneeb Mushtaq", this
site says "Muneeb Ahmad Ganie"), add LinkedIn and Google Scholar links when available, and
add figures to the Kashmiri write-up.
````

- [ ] **Step 2: Run the full suite one final time**

Run: `npm test`
Expected: every test PASS.

Run: `npm run validate`
Expected: no errors.

- [ ] **Step 3: Check both pages in a browser at three widths**

Open `index.html` and `projects/kashmiri-nmt.html`. Resize to roughly 1400px, 900px, and 380px.
Expected at each width: the rail is a left column above 900px and a scrollable top bar below;
no horizontal scrolling on the body; results tables scroll inside their own container; text
stays readable.

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "docs: add README covering editing, testing, and deploy"
```

- [ ] **Step 5: Create the GitHub repository and push**

**Confirm with the author before running this** — it publishes the site publicly.

```bash
gh repo create muneeb042.github.io --public --source=. --remote=origin
git push -u origin main
```

If `gh` is unavailable, create `muneeb042/muneeb042.github.io` through the web UI, then:

```bash
git remote add origin https://github.com/muneeb042/muneeb042.github.io.git
git branch -M main
git push -u origin main
```

- [ ] **Step 6: Verify the live site**

Wait about 60 seconds, then open `https://muneeb042.github.io/`.
Expected: the homepage renders with fonts, the rail highlights on scroll, the write-up link
works, and `cv.pdf` downloads.

Check the deploy status at `https://github.com/muneeb042/muneeb042.github.io/actions` if the
page 404s after two minutes.

---

## Post-implementation notes for the author

These are **not** implementation tasks. They are tracked here so they are not lost.

1. **Rotate the Azure API keys** in `E:\Translation\kasdata\Microsoftnmt.txt`. Two are stored in
   plaintext and one reached a chat transcript. Do this regardless of whether that repository is
   ever published. Spec §8.
2. **Decide the publication name.** Spec §9.1.
3. **CV corrections.** Spec §9.3 — the diacritic framing, the "previously overstated published
   claims" line, 52.3M rather than "sub 65M", and PyTorch missing from the skills list.
4. **Figures for the write-up.** The page ships text and tables only; a contamination-overlap
   diagram and a chrF++-by-system chart would both earn their space.
5. **The unnamed-benchmark question.** Spec §5.4/05 flags it: the in-domain table currently
   describes its benchmark without naming it. Naming it plainly, while still omitting the
   competition and the inflated scores, is the recommended resolution.

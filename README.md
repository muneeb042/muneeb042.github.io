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

Three rules worth knowing before you edit:

- Writing **"parity"** anywhere requires the Ks→En figure (`45.87`) to be on the same page,
  so the claim is never made without its counterweight.
- Quoting **80.3%** langID recall requires both caveats (`33.6`, `26.0`) on the page.
- The MedSPOT entry must render the full five-author list.

## Deploying

Push to `main`. GitHub Pages serves the repository root; the site is live in about 30 seconds.

`node_modules/` and `package-lock.json` are gitignored and never deployed.

## Outstanding

See §9 of the spec. In short: decide the publication name (arXiv says "Muneeb Mushtaq", this
site says "Muneeb Ahmad Ganie"), add LinkedIn and Google Scholar links when available, and
add figures to the Kashmiri write-up.

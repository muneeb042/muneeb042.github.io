# muneeb042.github.io

Personal research site. Plain HTML and CSS, no build step, no runtime dependencies.

Live: https://muneeb042.github.io/

## Editing

Content is written directly in the HTML. There is no data file and no template step.

| To change | Edit |
|---|---|
| Header: bio, links, portrait | `index.html`, section `#index` |
| Papers | `index.html`, section `#research` |
| Projects, experience | `index.html`, sections `#projects` and `#experience` |
| The Kashmiri write-up | `projects/kashmiri-nmt.html` |
| Colours, type, spacing | the `:root` block in `css/style.css` |

After any change to `css/`, run `node tools/stamp-css.mjs`. It stamps the stylesheet links with a
hash of the CSS so phones fetch the new file instead of a cached one; a test fails if you forget.

### Adding a paper

Copy an existing `<article class="item">` block inside `#research` and edit it. The homepage
follows the structure of [jonbarron.info](https://jonbarron.info/): a thumbnail on the left and the
text on the right. The pieces:

- `<div class="thumb">` is the thumbnail. It is a text tile for now. To use an image, replace it with
  `<img class="thumb" src="assets/img/NAME.png" alt="" width="160" height="120" />`.
- `<h3 class="item__title">` is the title, linked to the paper or project page.
- `<p class="item__meta">` is the full author list. Wrap your own name in `<strong>`.
- `<p class="item__venue">` holds the venue and year in `<em>`. Add `<span class="badge badge--wip">` for unpublished work.
- `<p class="item__links">` holds the links out, separated by ` / `.
- `<p class="item__summary">` is one paragraph a non-specialist can follow.
- `<p class="note">` states your specific contribution on multi-author work.

Add `item--highlight` to the article to give it the tinted background, as with the entries you
would point to first. The portrait slot in `#index` has a comment explaining how to swap in a photo.

## Testing

```bash
npm install   # first time only
npm test      # the full suite
npm run validate
```

### The content guards: read this before editing content

`tests/private/` holds extra checks on what the pages may say. It is gitignored, because everything
in this repository is public, so it exists only on the author's machine. `npm test` runs it when it
is there. If one of those checks fails, fix the content, not the check.

Three rules worth knowing before you edit:

- Writing **"parity"** anywhere requires the Ks→En figure (`45.87`) to be on the same page,
  so the claim is never made without its counterweight.
- Quoting **80.3%** langID recall requires both caveats (`33.6`, `26.0`) on the page.
- The MedSPOT entry must render the full five-author list.

## The CV

`cv.pdf` is built from `cv/cv.tex` (LaTeX, MiKTeX locally). Edit the source, then:

```bash
cd cv && pdflatex cv.tex && cp cv.pdf ../cv.pdf
```

Keep it in step with the homepage. Numbers about the Kashmiri project follow the same rules as
the site (see "The content guards" above): never state parity without the Ks->En figure beside it.

## Deploying

Push to `main`. GitHub Pages serves the repository root; the site is live in about 30 seconds.

Every tracked file is public, both in the repository and at the site's URL. Internal notes
(`docs/superpowers/`), the private guards, `node_modules/` and `package-lock.json` are gitignored.

## Outstanding

Decide the publication name (arXiv says "Muneeb Mushtaq", this
site says "Muneeb Ahmad Ganie"), add LinkedIn and Google Scholar links when available, and
add figures to the Kashmiri write-up.

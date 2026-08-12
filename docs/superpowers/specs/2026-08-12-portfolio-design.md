# Academic portfolio site — design spec

**Date:** 2026-08-12
**Owner:** Muneeb Ahmad Ganie
**Deploy target:** `muneeb042.github.io`
**Status:** approved, ready for implementation planning

---

## 1. Purpose

A personal research site whose job is to make a PhD supervisor or admissions committee take
the author seriously within about 90 seconds, and to give them something verifiable to click.

- **Audience:** PhD supervisors (cold email recipients), admissions committees, potential
  collaborators. Secondary: research-internship programs.
- **Applicant stage:** M.Tech CSE (2025–2027), applying for PhD entry **Fall 2027**.
- **Success criterion:** a supervisor who lands on the page can, without scrolling twice,
  identify the research area, see one peer-reviewed venue, and reach a substantive write-up.

### Non-goals

- Not a blog. No posts section, no RSS.
- Not a general software portfolio. Non-research projects are cut or demoted.
- No dark mode (see §6).
- No analytics, no third-party scripts, no cookie banner.

---

## 2. Positioning

**Committed lane: Multimodal AI.**

The hero commits to multimodal AI — how vision–language models ground, read, and reason over
real interfaces and documents. This was the author's explicit choice over two alternatives
(an "efficiency + honest evaluation" through-line, and a pure "benchmark integrity" framing).
It is defensible: supervisors filter by lane fit, and it matches where the M.Tech research is
actually going.

**Consequence accepted:** the Kashmiri NMT work — the strongest single artifact — is text-only
and therefore sits in `03 PROJECTS`, not in `02 RESEARCH`.

**Execution note.** Evaluation rigor is not the headline but appears as *texture*: MedSPOT's
actual contribution is an evaluation framework, so describing it accurately puts that quality
on the page without restructuring around it. Likewise the Kashmiri entry keeps its
contamination finding as its lead line.

### Hero copy (draft, to be finalised in implementation)

> **Muneeb Ahmad Ganie**
>
> I work on **multimodal AI** — how vision–language models ground, read, and reason over real
> interfaces and documents rather than curated benchmark images.
>
> M.Tech CSE at NIT Srinagar. My current research asks whether document-understanding VLMs can
> be made substantially cheaper without destroying the relational reasoning those tasks depend
> on. Previously co-authored a clinical GUI grounding benchmark at ECCV 2026. Looking for a PhD
> position starting Fall 2027.

---

## 3. Design direction

Chosen from three directions (Editorial / Swiss grid / Lab notebook), then refined from three
Swiss variants (Signal / Warm ink / Rail). **Winner: Swiss grid, "Rail" variant.**

### Signature device

A permanent left index rail that tracks scroll position. The reviewer always knows the whole
site is five sections and where they are in it.

### Tokens

| Token | Value | Use |
|---|---|---|
| `--ground` | `#FCFCFC` | page background |
| `--ink` | `#111111` | body text, rules, rail border |
| `--muted` | `#6A6A6A` | metadata, author lists, labels |
| `--faint` | `#9A9A9A` | inactive rail entries, table nulls |
| `--hairline` | `#E4E4E4` | row separators |
| `--cobalt` | `#1B4DFF` | **anything clickable, and only that** |
| `--cobalt-tint` | `#C2CFFF` | link underlines, chip borders |

`--cobalt` is load-bearing: it marks interactivity and the rail's current-section bar. Nothing
decorative is blue.

### Type

- **Sans:** Inter — body, headings, UI.
- **Mono:** IBM Plex Mono — rail, section labels, chips, tabular figures.
- Scale is deliberately short: 42px name / 19px sub-heads / 15px lede / 13.5px body /
  12.5px meta / 10px mono labels. Restraint is what makes it read as designed.
- Numerals in results tables use `font-variant-numeric: tabular-nums`.

### Components

- **Section header** — hairline rule above, mono label (`02 · RESEARCH`) plus item count.
- **Item row** — two columns: content, right-aligned year. Hairline between rows.
- **Badge** — cobalt outline for a real venue (`ECCV 2026 · POSTER`); grey outline for
  `IN PROGRESS`. Lets a reviewer separate published from ongoing without reading.
- **Link chip** — mono, bordered, cobalt (`ARXIV`, `CODE`, `BIBTEX`, `PROJECT SITE`).
- **Contribution note** — italic, muted, under multi-author entries.

---

## 4. Site structure

```
index.html                     one scrolling page, five sections
projects/kashmiri-nmt.html     the one detail page
```

### Homepage sections

| # | Section | Contents |
|---|---|---|
| 01 | INDEX | Name, hero, links, CV |
| 02 | RESEARCH | MedSPOT · Token Compression |
| 03 | PROJECTS | Kashmiri NMT · Transformer from scratch · Skull stripping |
| 04 | EXPERIENCE | TA @ NIT Srinagar · Scale AI / Outlier |
| 05 | CONTACT | Email · GitHub · LinkedIn |

`02 RESEARCH` precedes `03 PROJECTS` so peer-reviewed multimodal work is seen before anything
self-directed.

### Detail pages

**One only:** `projects/kashmiri-nmt.html`.

- **MedSPOT gets no detail page.** It already has an official project site and an arXiv page,
  and the author is third of five. A separate deep-dive would duplicate a group site and risk
  reading as overclaiming a collaboration. The homepage entry links out and states the author's
  specific contribution.
- **Token Compression gets no detail page** until it has results. Until then it is a
  three-line homepage entry badged `IN PROGRESS`.
- **AI Chess Trainer is cut entirely.** It does not support the thesis.

---

## 5. Verified content

Every factual claim below was checked against project source material: `E:\Translation`
(results files, `research-paper-ledger.md`, project memory), `Updated_Resume.pdf`, and the
public arXiv record. **Claims that failed verification are listed in §5.5 and must not appear.**

### 5.1 Profile

| Field | Value |
|---|---|
| Name (site) | Muneeb Ahmad Ganie |
| Name (publications) | **Muneeb Mushtaq** — ⚠️ unresolved, see §9.1 |
| Current | M.Tech CSE, NIT Srinagar, GPA 9.25 (Aug 2025 – 2027) |
| Prior | BE CSE, Jadavpur University, GPA 8.0 (2019 – 2023) |
| GitHub | `muneeb042` |
| Site | `muneeb042.github.io` |
| Target | PhD entry Fall 2027 |
| Photo | none — deliberate |

Also true and currently absent from the CV: **native Kashmiri speaker**. This is a genuine
methodological asset (the project's own ledger says several findings rest on native-speaker
judgments — the numeral table, the langID lexicon rulings) and should appear on the Kashmiri
page.

### 5.2 `02 RESEARCH` — MedSPOT

- **Title:** *MedSPOT: A Workflow-Aware Sequential Grounding Benchmark for Clinical GUI*
- **Authors:** Rozain Shakeel, Abdul Rahman Mohammad Ali, **Muneeb Mushtaq**,
  Tausifa Jan Saleem, Tajamul Ashraf
- **Venue:** ECCV 2026 — accepted, poster
- **arXiv:** `2603.19993` (submitted 2026-03-20)
- **Project site:** `https://rozainmalik.github.io/MedSPOT_web/`
- **Scale:** 216 task-driven videos, 597 annotated keyframes, 10 clinical software platforms;
  each task is 2–3 interdependent grounding steps
- **Protocol:** evaluation halts at the first error, so failures propagate as they would in a
  real clinic; six failure classes — edge bias, small-target errors, no prediction, near miss,
  far miss, toolbar confusion. 16 MLLMs evaluated.
- **Finding:** accuracy that looks acceptable on single-step grounding degrades substantially
  over two or three dependent steps.
- **Author's contribution (confirmed by the author):** curated **two-thirds of the benchmark
  data**, and designed the evaluation framework and failure taxonomy — Step Hit Rate, Step-1
  Accuracy, Weighted Prefix Score, Task Completion Accuracy.

Rendered with the full author list and an explicit contribution note. The entry must not imply
sole authorship.

### 5.3 `02 RESEARCH` — Token Compression for Document-Understanding VLMs

- Status: **in progress**, M.Tech research.
- Framing: running large multimodal models over documents and tables is expensive, and the
  obvious fixes — dropping or pooling visual tokens — remove exactly the spatial relationships
  that table and form reasoning depend on. A survey of the field paired with a controlled study
  testing whether the proposed direction survives that trade-off.
- No numbers, no claims. Badged `IN PROGRESS`.

### 5.4 `03 PROJECTS` — Kashmiri NMT (detail page)

**Page lead: the contamination finding** (chosen over the model result and the low-resource
framing). It is field-level, even-handed, and ranked #1 in the project's own ledger.

#### Page structure

| # | Section | Contents |
|---|---|---|
| 01 | WHY KASHMIRI | InPage Private-Use-Area barrier; Sangraha mislabeling |
| 02 | CONTAMINATION | the 72% finding — the lead |
| 03 | CORPUS | 212,424 pairs; the langID diagnosis |
| 04 | MODEL | 52.3M architecture; the hardware |
| 05 | RESULTS | both directions, full table |
| 06 | WHAT DIDN'T WORK | four null/negative results |
| 07 | LIMITATIONS | the caveats that must appear |

#### 01 — Why Kashmiri is under-served

Two verified findings, neither currently on the CV:

- **The InPage Private-Use-Area barrier.** Kashmiri has a large written corpus — roughly 45
  years of *Anhaar*, books, newspapers — that is not in Unicode: every glyph extracts as
  U+F000–F0FF. This reframes "low-resource" from *little text exists* to *the text exists and
  machines cannot read it*. The ledger calls this the strongest framing sentence available.
- **AI4Bharat Sangraha's `verified/kas` split is 0.3% Kashmiri** — 297 documents, mostly
  Persian, Hindi, Romanized Bollywood lyrics, and English web copy. Direct, checkable evidence
  that Kashmiri is under-served by massively multilingual resources.

#### 02 — The contamination finding (lead)

- **729 of 1,012 FLORES-200 `kas_Arab` devtest segments (72.0%) have a twin in a corpus built
  from BPCC/NLLB.** Dev split: 722 of 997 (72.4%).
- **Exact-hash guards return zero.** The overlap is only visible under punctuation-and-case
  normalisation. A single stripped trailing period defeats an exact-match leakage list.
- **Removing it costs 0.74% of the training corpus** (1,458 pairs).
- **FLORES+ does not fix it:** its `kas_Arab` is byte-identical to FLORES-200, verified across
  all 1,012 rows.
- **Baseline exposure is unresolved in both directions** — IndicTrans2 shares BPCC provenance
  (AI4Bharat authors both), Microsoft's training data is undisclosed, NLLB's held-out status is
  likely but unverified. This even-handedness is what makes the finding publishable rather than
  self-serving, and the page must state it.
- Every removal is logged with row, side, kind, score, and the matching FLORES line.

#### 03 — Corpus

- **212,424 train / 969 dev** (`corpus_clean_v2`), decontaminated.
- Pipeline: normalise → length filter → language-ID filter → exact cross-source dedup →
  near-duplicate detection → leakage guard, with LaBSE/LASER alignment scoring as metadata.
- **The langID diagnosis.** The original `is_kashmiri` heuristic keyed on marker *diacritics*,
  which Kashmiri writers routinely omit — so it silently discarded roughly 23,000 genuine
  pairs. Replacing it with a diacritic-independent function-word lexicon raised recall to
  **80.3% (95% CI 79.5–81.5)**.
  - ⚠️ **Framing correction.** The CV calls this "a Unicode diacritic-matching defect." It was
    not a matching bug; it was a design flaw in a heuristic. The corrected framing is both more
    accurate and more impressive.
  - ⚠️ **Required caveats:** recall is **33.6% at 1–4 tokens** — it is almost entirely a
    function of sentence length. **Urdu false-positive rate is 26.0%**, the measured price of
    keeping `کیا`/`کر` on a native-speaker ruling. Never quote 80.3% bare.

#### 04 — Model

- **52.3M-parameter from-scratch encoder–decoder** (`base65m_clean_v2`, seed 42) —
  the reference model. `base65m` is a legacy tag; the parameter count is 52.3M.
- Architecture: `nn.MultiheadAttention`, joint 16k SentencePiece unigram over En+Ks, direction
  control symbols `<2en>`/`<2ks>` (the tag names the *target*), tied embeddings, sinusoidal
  positional encoding, Post-LN, Noam schedule, label smoothing 0.1, bf16 AMP, token-budget
  batching (`max_tokens` 4000 × `grad_accum` 8 = 32k effective). Each pair yields two training
  examples.
- **Hardware: a 10.75 GiB MIG slice of a shared H100 NVL**, not a whole H100. State it
  accurately — the constraint is the better story.
- Decode: beam 5, length penalty 0.6. Ship checkpoint is `avg5.pt`, a plain average of the last
  five checkpoints, which involves **no model selection** — preferred over `best.pt`.

#### 05 — Results

FLORES-200 devtest, chrF++ (`sacrebleu.corpus_chrf(word_order=2)`) and BLEU, beam 5, `avg5.pt`,
all measured through the same `src/evaluate.py` path.

| System | Params | En→Ks chrF++ | En→Ks BLEU | Ks→En chrF++ | Ks→En BLEU |
|---|---|---|---|---|---|
| **Ours — `base65m_clean_v2`** | **52.3M** | **31.87** | **5.78** | **45.87** | **19.15** |
| Ours — capacity arm | 64.9M | 31.88 | 5.65 | 46.49 | 19.69 |
| NLLB-600M | 600M | 31.06 | 5.20 | 53.52 | 28.49 |
| NLLB-1.3B | 1.3B | 32.23 | 5.58 | 57.24 | 33.05 |
| IndicTrans2-1B (zero-shot) | 1B | 34.78 | 6.85 | 59.66 | 35.96 |
| Microsoft Translator (Azure) | undisclosed | 35.20 | 7.04 | 61.84 | 38.10 |
| koshur-kouter (Gemma-3 4.5B) | 4.5B | 28.77 | 4.04 | 46.87 | 20.59 |

**Both directions must be shown.** The result is asymmetric: parity with NLLB-600M into
Kashmiri, and **7.65 chrF++ behind it out of Kashmiri**. Showing the deficit is what makes the
parity claim believable.

Supporting notes for the page:
- The two headline figures are **gate-verified reproducible to 16 significant figures** across
  two independent jobs. That reproducibility gate is worth a sentence of its own.
- Baselines were re-run at beam 4 *and* beam 5; beam 4 reproduced bit-exact and 4→5 moves any
  baseline by ≤0.19. So the beam mismatch is measured and immaterial — say so rather than hedge.

In-domain comparison (corrected scores):

> ⚠️ **Unresolved tension, decide at implementation.** These figures are KATHE scores, and the
> author's decision was to omit KATHE. Citing them while refusing to name the benchmark is
> itself a small evasion. Two honest resolutions: **(a)** name the benchmark and its metric
> plainly while still omitting the competition, the placement, and 23.09/24.60 — nothing in the
> ledger forbids this; or **(b)** drop this table and state the 1B-vs-52M finding qualitatively
> without numbers. **(a) is recommended.** Do not ship an unnamed benchmark.

| System | Score |
|---|---|
| Ours — 52.3M from scratch | **13.15** |
| IndicTrans2-1B, full finetune, 2 epochs | 13.04 |
| IndicTrans2-1B, finetune, 1 epoch | 11.44 |
| IndicTrans2-1B, LoRA | 8.00 |
| IndicTrans2-1B, zero-shot | 7.67 |
| NLLB-600M, zero-shot | 4.44 |

**A fully finetuned 1B multilingual model only ties a 52.3M from-scratch model on the target
domain, while being ~19× larger.** Finetuning moved the domain metric **+70%** (7.67 → 13.04)
while moving FLORES by nothing — so the honest headline is *FLORES is not the verdict on a
domain task*, **not** "finetuning does not transfer."

#### 06 — What didn't work

Four verified null/negative results. This section is a differentiator; most student portfolios
have nothing like it.

- **Extra capacity alone buys nothing out of domain.** +12.6M parameters in `d_ff` gave
  **+0.009** en2ks chrF++ on FLORES devtest (+1.00 in-domain), with identical mean output
  length ruling out a length artefact. The recipe, not the parameter count, moves the model.
- **Rebuilding the SentencePiece model did not improve numeral fragmentation** (2.39 → 2.46
  pieces/word — slightly worse). 128 numeral lines in 217,387 (the earlier `corpus_clean`
  build) is 0.06% of the corpus, far too rare for SentencePiece to allocate pieces. The lever is
  corpus coverage, not the tokenizer. Predicted to work, measured, did not.
- **A previously reported seed-instability finding was retracted.** A 5.79 chrF++ spread with
  "seed 13 a lone low basin" was measured on the contaminated corpus; on `corpus_clean_v2` the
  band is **≤0.44** and **the sign reverses** — seed 13 leads in 4 of 5 cells. Reported as a
  retraction, because retracting your own headline finding is the point.
- **The strict-vs-random test-split gap is difficulty, not memorisation.** A control model that
  never saw the added data shows the same gap; difference-in-differences = 0.18 chrF++.

Optional sidebar — **two bugs that would have produced a wrong published finding**:
`decode.py` skipped `final_norm` (invisible under Post-LN, would have scored all five Pre-LN
arms as noise), and `average_ckpts.py` sorted checkpoints lexicographically, so "last 5" meant
[38000, 4000, 40000, 6000, 8000].

#### 07 — Limitations

- Single-seed comparisons; n=2 bounds the band at ≤0.44 chrF++ but is **a floor, not a variance
  estimate**.
- langID recall 80.3% overall but 33.6% at 1–4 tokens; Urdu false-positive rate 26.0%.
- **Baseline contamination is unresolved, not favourable.**
- Dev set carries a permanent noise floor: ~15 of 1,000 pairs called misaligned by both LaBSE
  and LASER, left in place for comparability.
- In-domain dev caveat: 104 of 994 dev English sides (10.5%) appear verbatim in train, paired
  with different Kashmiri; **0 exact dev pairs are in train**.
- `kas_Deva` (Devanagari) is deliberately out of scope.

### 5.5 Claims that must NOT appear

Derived from the project's ledger §2. The site is bound by the same rules as the paper.

| Forbidden | Why |
|---|---|
| "Our 52M **beats** NLLB-600M" | Measured on a 72%-contaminated test set. **"Parity" is the sanctioned word** and the CV already uses it correctly. |
| FLORES numbers **31.41**, **34.71**, or any figure for `base65m`, `base65m_q`, `_s7`, `_s13`, `_s42` | All trained on the contaminated 196k corpus. |
| KATHE **23.09** / **24.60**, the first-place finish, "+8.73 over 2nd" | Inflated by a 59% overlap with training data. **Author's decision 2026-08-12: omit the competition entirely.** The corrected in-domain figures (13.15 / 13.04) are retained, as they violate nothing. |
| Seed spread "5.79 / 10.15", "seed 13 is a lone low basin" | Refuted on the clean corpus; the sign reversed. |
| Any metric on the withdrawn "native test set" | The set was not genuinely native; the numbers were deleted, not archived. Do not reconstruct. |
| "`is_kashmiri` recall is 39%" | Retracted. Correct figure 80.3%. |
| "IndicProcessor normalisation depressed the IT2 baseline" | Refuted; two code paths were conflated. The IT2 row stands unqualified. |
| "Finetuning IndicTrans2 does not transfer" (bare) | It transferred +70% on the domain metric. |
| "Leakage / memorisation inflates Qamar et al.'s 66.21" | The project's own control run refutes the mechanism. Write **train–test similarity**. |
| "Capacity is worth +1.45 chrF++" | Measured inside warmup. At convergence: +0.009. |
| "correcting previously overstated **published** claims" (current CV wording) | Reads as debunking others' papers; the retractions were the author's own. **Rewrite or drop.** |

### 5.6 `03 PROJECTS` — remaining entries

- **Autoregressive Transformer from First Principles.** BPE tokenizer, causal self-attention,
  full pretraining and evaluation loop written without high-level LLM libraries; then GPT-2
  weight loading, architectural surgery for classification, and instruction finetuning.
  Framed **as foundations, not as a research contribution** — faculty will recognise the
  curriculum. Kept short.
- **Skull Stripping for Brain MRI.** Classical CV: 3D volume reading, 2D slice conversion,
  intensity thresholding, morphological post-processing, custom row-wise algorithm. Demoted to
  a two-line entry.

### 5.7 `04 EXPERIENCE`

- **Teaching Assistant, NIT Srinagar** (Sep 2025 – present) — Python Programming Lab,
  Computer Networks Lab.
- **AI Training Specialist, Scale AI / Outlier** (Jan 2024 – present) — RLHF data, prompt
  design, and model evaluation across Python, Java, C++.

---

## 6. Responsive, accessibility, performance

**Rail.** Fixed 148px at ≥900px. Below 900px it collapses to a 48px sticky top bar carrying the
five section numbers plus the current section name, horizontally scrollable; the name moves
into the page header. No hamburger — five items do not need a menu.

**Accessibility.**
- Semantic `<nav>` / `<main>` / `<section>` landmarks, ordered headings, skip link.
- Cobalt `:focus-visible` rings on every interactive element.
- Rail entries are **real anchors**: navigation works with JavaScript disabled. The scroll-spy
  highlight is progressive enhancement via `IntersectionObserver`.
- `prefers-reduced-motion` honoured.
- Contrast (computed, WCAG 2.1 relative luminance): ink/ground **18.6:1**, cobalt/ground
  **5.8:1**, muted/ground **5.3:1**. All pass AA for normal text; ink passes AAA. Cobalt at
  5.8:1 passes AA but **not** AAA, so it is never used for long-form body text — only links,
  chips, and the rail marker. An automated test pins these values.
- Results tables wrap in an `overflow-x: auto` container; the page body never scrolls sideways.

**Light palette only, deliberately.** The Swiss direction is a committed look; a half-hearted
dark mode would weaken it. Recorded as a decision, not an omission.

**Performance.**
- Self-hosted subset `woff2` for Inter and IBM Plex Mono (~35KB total). No font CDN — faster,
  no third-party requests, works offline.
- Budget: **under 150KB** for the homepage, no render-blocking resources.
- A **print stylesheet**, because some supervisors will print the page.

---

## 7. Content model and deploy

**Content is authored directly in semantic HTML.** An earlier draft of this design put content
in `data/content.js` rendered by JavaScript; that was **reversed**. A JS-rendered page has an
empty source: search engines cannot index it, a link pasted into Slack or email produces no
preview, and readers with JS blocked see nothing. For an academic site whose whole purpose is
discoverability, that trade is wrong — and the content changes roughly four times a year, so
the convenience of a data file is worth little.

JavaScript is used **only** for the scroll-spy highlight. The site is fully functional without it.

```
index.html                    content in clearly-marked sections
projects/kashmiri-nmt.html    the write-up
css/style.css                 one stylesheet; palette as CSS custom properties
js/nav.js                     scroll-spy only, ~40 lines
assets/fonts/*.woff2          self-hosted subsets
assets/img/                   figures for the write-up
cv.pdf
README.md                     "how to add a paper", written for the author in six months
.gitignore                    excludes .superpowers/
```

**Metadata:** `<meta name="description">`, Open Graph tags, and JSON-LD `Person` markup so link
previews and search results are correct.

**Deploy:** repo `muneeb042/muneeb042.github.io`, push to `main`, live in ~30 seconds. A custom
domain later is one `CNAME` file.

---

## 8. 🔴 Security — blocking for any repo release

The Translation ledger §6 flags `E:\Translation\kasdata\Microsoftnmt.txt` as holding **two Azure
API keys in plaintext**, and records that a key was pasted into a chat transcript on 2026-07-24.

**Verified 2026-08-12 — the file no longer exists and the repo is clean:**

| Check | Result |
|---|---|
| `kasdata\` or `Microsoftnmt.txt` anywhere on `E:\` | not found |
| Ever tracked in git | never — the repo went under git 2026-07-25, one day after the exposure |
| 32-hex literals in `.py/.sh/.slurm/.yaml/.env/.ps1` across the repo | zero |
| How `microsoft_pipeline` obtains the key | `os.environ.get("AZURE_TRANSLATOR_KEY")` |

**The secret sweep is therefore satisfied**, and it no longer blocks publishing the Translation
repo. The ledger's §6 wording is stale on this point.

**Rotation is still outstanding and is a separate matter.** Deleting a file does not un-expose a
key that was disclosed in a transcript. If the exposed key is still the live value of
`AZURE_TRANSLATOR_KEY`, it should be rotated in the Azure portal regardless of what is on disk.

The site still links to a write-up rather than a repo at launch, but now only because the repo
has not been published, not because it is unsafe to publish.

---

## 9. Open items for the author

These do not block implementation. Each has a defined fallback so the site can ship without them.

### 9.1 Name discrepancy — decide before launch

Publications list **Muneeb Mushtaq**; the CV and site say **Muneeb Ahmad Ganie**. Google Scholar
will not merge them, a supervisor searching the CV name will not find the ECCV paper, and one
who reads both sees two identities.

Pick one academic name and use it consistently. arXiv permits author-metadata corrections on a
new version. **Fallback if undecided:** the site uses "Muneeb Ahmad Ganie" as the page identity
and renders the MedSPOT author list verbatim with a parenthetical noting the same person.

### 9.2 Assets needed

| Item | Status | Fallback |
|---|---|---|
| `cv.pdf` | `Updated_Resume.pdf` present; needs CV fixes below | ship as-is |
| Kashmiri figures | none yet | page ships text + tables only |
| LinkedIn URL | not supplied | omit the link |
| Google Scholar profile | not supplied | omit the link |
| Kashmiri repo / model card | **blocked by §8** | write-up stands alone |

### 9.3 CV corrections worth making

The site and CV should agree. Independent of the site:

- Rewrite *"Unicode diacritic-matching defect"* → the heuristic depended on diacritics Kashmiri
  writers routinely omit.
- Rewrite or drop *"correcting previously overstated published-style claims"* (see §5.5).
- Replace *"Sub 65M-parameter"* with **52.3M**, and consider adding the capacity null result.
- **Skills lists TensorFlow/Keras and omits PyTorch**, but the work is unmistakably PyTorch.
- Consider adding: native Kashmiri speaker; the Sangraha finding; the InPage barrier.

### 9.4 Deferred

- Token Compression detail page, once it has results.
- Custom domain.
- Publications section proper, once there is more than one paper.

---

## 10. Decision log

| Decision | Chosen | Rejected |
|---|---|---|
| Stack | Static HTML/CSS/JS on GitHub Pages | Astro; al-folio/Jekyll |
| Structure | One scrolling page + detail pages | Strict single page; classic multi-page |
| Design language | Swiss grid | Editorial serif; lab-notebook mono |
| Swiss variant | Rail | Signal (yellow); Warm ink (oxblood) |
| Positioning | Multimodal AI, straight | Efficiency + honest evaluation; benchmark integrity |
| Detail pages | Kashmiri NMT only | MedSPOT page (duplicates group site); Token Compression (no results) |
| KATHE | Omit entirely | Tell the full self-audit story; placement only |
| Kashmiri page lead | Contamination finding | Model result; InPage framing |
| Content model | Semantic HTML | JS-rendered data file (**reversed mid-design**, §7) |
| Colour scheme | Committed light | Dark mode |
| Chess Trainer | Cut | Keep |

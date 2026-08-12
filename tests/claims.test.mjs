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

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

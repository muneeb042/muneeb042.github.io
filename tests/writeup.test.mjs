import { test } from "node:test";
import assert from "node:assert/strict";
import { loadDoc, readHtml } from "./lib/dom.mjs";

const PAGE = "projects/kashmiri-nmt.html";
const SECTIONS = ["why", "corpus", "model", "results", "examples", "study", "contamination", "nulls", "limits"];

test("write-up has all nine sections in order", () => {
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

test("architecture study states the one large effect and shows its figure", () => {
  const doc = loadDoc(PAGE);
  const s = doc.getElementById("study");
  assert.match(s.textContent, /7\.16/, "missing the Pre-LN effect");
  assert.match(s.textContent, /0\.44/, "missing the seed band");
  assert.ok(s.querySelector("figure img[alt]"), "missing the architecture figure");
});

test("the abstract leads with the system, not the contamination finding", () => {
  const abs = loadDoc(PAGE).querySelector(".abstract").textContent;
  assert.match(abs, /212,424/);
  assert.match(abs, /52\.3M/);
  assert.doesNotMatch(abs, /contaminat/i);
});

test("examples show model output in both directions, with references and Kashmiri marked RTL", () => {
  const doc = loadDoc(PAGE);
  const s = doc.getElementById("examples");
  const dirs = [...s.querySelectorAll(".mtx-ex__dir")].map((d) => d.textContent);
  assert.ok(dirs.some((d) => /En.Ks/.test(d)) && dirs.some((d) => /Ks.En/.test(d)), "need both directions");
  assert.ok(s.querySelectorAll('[lang="ks"][dir="rtl"]').length >= 6, "Kashmiri text must be lang=ks dir=rtl");
  assert.match(s.textContent, /Reference/);
  assert.ok(s.querySelector('img[src$="kashmiri-examples.gif"]'), "examples need the animation");
});

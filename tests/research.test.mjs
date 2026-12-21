import { test } from "node:test";
import assert from "node:assert/strict";
import { loadDoc, readHtml } from "./lib/dom.mjs";

test("research section holds exactly three items", () => {
  const doc = loadDoc("index.html");
  const items = doc.querySelectorAll("#research .item");
  assert.equal(items.length, 3);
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

test("work under review stays unidentifiable: no venue, authors, or numbers", () => {
  const doc = loadDoc("index.html");
  const items = [...doc.querySelectorAll("#research .item")];
  const g = items.find((i) => /Medical Imaging Software/i.test(i.textContent));
  assert.ok(g, "missing the GUI grounding entry");
  assert.ok(g.querySelector(".badge--wip"), "must carry the in-progress badge");
  assert.doesNotMatch(g.textContent, /CVPR|ICCV|NeurIPS|under review|\d+(\.\d+)?\s*%/i, "must not name a venue or cite results");
  for (const a of g.querySelectorAll("a")) {
    assert.match(a.getAttribute("href"), /^assets\/img\//, "may link only to its own figure, never to code, papers, or models");
  }
  assert.doesNotMatch(g.textContent, /GUI-Rx|ClinGround|\b(2B|4B|9B)\b/, "must not name the paper, dataset, or model sizes");
  for (const img of g.querySelectorAll("img")) {
    assert.doesNotMatch(img.getAttribute("src"), /gui-grounding/, "no figures from the paper (user, 2026-12-21)");
  }
  assert.doesNotMatch(
    g.textContent,
    /accessibility tree|wrong click ends|re-ground|reads? back|metadata-free|anchor-attention|linear-attention/i,
    "keep the paper's own wording off the site (user, 2026-12-21)",
  );
});

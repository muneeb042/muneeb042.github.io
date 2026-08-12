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

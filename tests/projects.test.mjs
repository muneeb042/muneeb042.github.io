import { test } from "node:test";
import assert from "node:assert/strict";
import { loadDoc, readHtml } from "./lib/dom.mjs";

test("projects section holds exactly four items and no chess trainer", () => {
  const doc = loadDoc("index.html");
  assert.equal(doc.querySelectorAll("#projects .item").length, 4);
  assert.doesNotMatch(readHtml("index.html"), /chess/i, "AI Chess Trainer is cut (spec §4)");
});

test("Kashmiri entry leads the projects, gives both directions, and links to the write-up", () => {
  const doc = loadDoc("index.html");
  const items = [...doc.querySelectorAll("#projects .item")];
  const kashmiri = items[0];
  assert.match(kashmiri.textContent, /Kashmiri/, "Kashmiri NMT must lead the projects section");
  assert.match(kashmiri.textContent, /31\.87/, "must state the En->Ks figure");
  assert.match(kashmiri.textContent, /45\.87/, "must state the Ks->En figure beside it");
  assert.doesNotMatch(kashmiri.textContent, /72%/, "contamination is no longer the headline (user, 2026-12-21)");
  assert.ok(
    kashmiri.querySelector('a[href="projects/kashmiri-nmt.html"]'),
    "must link to the write-up",
  );
});

test("the surgical project credits its IIT Roorkee supervisor", () => {
  const html = readHtml("index.html");
  assert.match(html, /Abdul Saleem Mir/);
  assert.match(html, /IIT Roorkee/);
});

test("experience section holds exactly four items", () => {
  const doc = loadDoc("index.html");
  assert.equal(doc.querySelectorAll("#experience .item").length, 4);
});

test("every experience entry is detailed with at least two points", () => {
  const doc = loadDoc("index.html");
  for (const item of doc.querySelectorAll("#experience .item")) {
    assert.ok(item.querySelectorAll(".item__points li").length >= 2, item.querySelector("h3").textContent);
  }
});

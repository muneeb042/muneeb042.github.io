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

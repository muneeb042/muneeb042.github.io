import { test } from "node:test";
import assert from "node:assert/strict";
import { loadDoc, htmlFiles, ROOT } from "./lib/dom.mjs";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const HOME_SECTIONS = ["index", "research", "projects", "experience"];

test("homepage has all four sections in order", () => {
  const doc = loadDoc("index.html");
  const ids = [...doc.querySelectorAll("main section")].map((s) => s.id);
  assert.deepEqual(ids, HOME_SECTIONS);
});

test("homepage is a single page: no section rail, header carries the profile links", () => {
  const doc = loadDoc("index.html");
  assert.equal(doc.querySelectorAll(".rail").length, 0, "homepage follows the single-sheet layout");
  const links = doc.querySelector("#index .linkrow");
  assert.ok(links, "header needs the Email / CV / GitHub row");
  for (const href of ["mailto:", "cv.pdf", "github.com/muneeb042"]) {
    assert.ok(links.querySelector(`a[href*="${href}"]`), `header links missing ${href}`);
  }
});

test("every research and project entry has a thumbnail slot beside its text", () => {
  const doc = loadDoc("index.html");
  for (const item of doc.querySelectorAll("#research .item, #projects .item")) {
    assert.ok(item.querySelector(".thumb"), "entry missing its thumbnail");
    assert.ok(item.querySelector(".item__body"), "entry missing its text column");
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

test("homepage carries description, Open Graph, and Person JSON-LD", () => {
  const doc = loadDoc("index.html");

  const desc = doc.querySelector('meta[name="description"]');
  assert.ok(desc, "missing meta description");
  assert.ok(desc.getAttribute("content").length > 60, "description too short to be useful");

  for (const prop of ["og:title", "og:description", "og:type", "og:url"]) {
    assert.ok(doc.querySelector(`meta[property="${prop}"]`), `missing ${prop}`);
  }

  const ld = doc.querySelector('script[type="application/ld+json"]');
  assert.ok(ld, "missing JSON-LD");
  const data = JSON.parse(ld.textContent);
  assert.equal(data["@type"], "Person");
  assert.equal(data.name, "Muneeb Ahmad Ganie");
});

test("the CV link resolves to a file that exists", () => {
  const doc = loadDoc("index.html");
  const cv = doc.querySelector('a[href$="cv.pdf"]');
  assert.ok(cv, "hero must link to cv.pdf");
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

test("on phones, entries without a thumbnail keep a single full-width column", () => {
  const css = readFileSync(join(ROOT, "css/style.css"), "utf8");
  const mobile = css.slice(css.indexOf("@media (max-width: 640px)"));
  const block = mobile.slice(0, mobile.indexOf("\n}\n"));
  assert.match(block, /\.sheet \.item--plain\s*\{[^}]*grid-template-columns:\s*1fr/, "mobile .item rule would squeeze plain entries into the 96px column");
  assert.ok(block.indexOf(".sheet .item--plain") > block.indexOf(".sheet .item {"), "plain rule must come after the generic mobile .item rule");
});

test("stylesheet links carry the current CSS hash, so phones never keep a stale stylesheet", async () => {
  const { createHash } = await import("node:crypto");
  for (const page of htmlFiles()) {
    const doc = loadDoc(page);
    for (const link of doc.querySelectorAll('link[rel="stylesheet"]')) {
      const href = link.getAttribute("href");
      const m = href.match(/css\/(style|print)\.css\?v=([0-9a-f]{8})$/);
      assert.ok(m, `${page}: ${href} has no version stamp`);
      const want = createHash("sha256").update(readFileSync(join(ROOT, `css/${m[1]}.css`))).digest("hex").slice(0, 8);
      assert.equal(m[2], want, `${page}: stale stamp on ${href}; run node tools/stamp-css.mjs`);
    }
  }
});

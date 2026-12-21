import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { loadDoc, htmlFiles, ROOT } from "./lib/dom.mjs";

const MAX_THUMB_BYTES = 30 * 1024;
const MAX_FIGURE_BYTES = 200 * 1024;
/** Animations: thumbnails load lazily on the homepage; full GIFs load only when clicked. */
const MAX_GIF_THUMB_BYTES = 160 * 1024;
const MAX_GIF_BYTES = 1200 * 1024;

test("every research and project entry shows an image thumbnail with alt text", () => {
  const doc = loadDoc("index.html");
  for (const item of doc.querySelectorAll("#research .item, #projects .item")) {
    const img = item.querySelector("img.thumb");
    assert.ok(img, `entry without an image: ${item.querySelector("h3").textContent.trim()}`);
    assert.ok(img.getAttribute("alt")?.length > 10, "thumbnail needs descriptive alt text");
    assert.ok(img.getAttribute("width") && img.getAttribute("height"), "thumbnail needs width and height");
  }
});

test("every referenced image exists and stays within its size budget", () => {
  for (const file of htmlFiles()) {
    const doc = loadDoc(file);
    const refs = [
      ...[...doc.querySelectorAll("img[src]")].map((i) => i.getAttribute("src")),
      ...[...doc.querySelectorAll("a[href]")]
        .map((a) => a.getAttribute("href"))
        .filter((h) => /\.(webp|png|jpe?g|svg)$/.test(h)),
    ];
    for (const ref of refs) {
      const path = join(ROOT, dirname(file), ref);
      assert.ok(existsSync(path), `${file}: missing image ${ref}`);
      const gif = /\.gif$/.test(ref) || (/\.webp$/.test(ref) && readFileSync(path).includes("ANIM"));
      const thumb = /-thumb\./.test(ref);
      const limit = gif ? (thumb ? MAX_GIF_THUMB_BYTES : MAX_GIF_BYTES) : thumb ? MAX_THUMB_BYTES : MAX_FIGURE_BYTES;
      assert.ok(statSync(path).size < limit, `${file}: ${ref} is over ${limit / 1024}KB`);
    }
  }
});

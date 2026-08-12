import { test } from "node:test";
import assert from "node:assert/strict";
import { statSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./lib/dom.mjs";

const BUDGET_BYTES = 150 * 1024;

/** Upper bound for a single font file. Catches latin-ext (~85KB) and full
 *  (~133KB) subsets while allowing the 48KB variable latin face. */
const MAX_FONT_BYTES = 60 * 1024;

function size(relativePath) {
  return existsSync(join(ROOT, relativePath)) ? statSync(join(ROOT, relativePath)).size : 0;
}

function fontFiles() {
  const dir = join(ROOT, "assets/fonts");
  return existsSync(dir) ? readdirSync(dir) : [];
}

test("homepage plus its assets stays under 150KB", () => {
  const fonts = fontFiles().map((f) => size(join("assets/fonts", f)));
  const total =
    size("index.html") +
    size("css/style.css") +
    size("css/print.css") +
    size("js/nav.js") +
    fonts.reduce((a, b) => a + b, 0);

  assert.ok(
    total < BUDGET_BYTES,
    `homepage weight ${(total / 1024).toFixed(1)}KB exceeds the 150KB budget`,
  );
});

test("no font file is a non-latin subset", () => {
  for (const file of fontFiles()) {
    assert.ok(
      size(join("assets/fonts", file)) < MAX_FONT_BYTES,
      `${file} is larger than ${MAX_FONT_BYTES / 1024}KB — likely the wrong subset`,
    );
  }
});

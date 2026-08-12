import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./lib/dom.mjs";

/** WCAG 2.1 relative luminance. */
function luminance(hex) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function token(name) {
  const css = readFileSync(join(ROOT, "css/style.css"), "utf8");
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  assert.ok(match, `token --${name} not found in css/style.css`);
  return match[1];
}

test("ink on ground passes WCAG AAA", () => {
  assert.ok(ratio(token("ink"), token("ground")) >= 7, "ink must reach AAA (7:1)");
});

test("cobalt and muted pass WCAG AA for normal text", () => {
  assert.ok(ratio(token("cobalt"), token("ground")) >= 4.5, "cobalt must reach AA (4.5:1)");
  assert.ok(ratio(token("muted"), token("ground")) >= 4.5, "muted must reach AA (4.5:1)");
});

test("cobalt is documented as AA-not-AAA, so it is never body text", () => {
  const r = ratio(token("cobalt"), token("ground"));
  assert.ok(r < 7, "if cobalt now reaches AAA, update the spec note in §6");
});

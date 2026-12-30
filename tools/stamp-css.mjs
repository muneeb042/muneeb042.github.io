// Stamps each stylesheet link with a short hash of the CSS file, so browsers
// fetch a changed stylesheet at once instead of reusing a cached copy.
// Run after any CSS edit:  node tools/stamp-css.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const hash = (f) => createHash("sha256").update(readFileSync(join(ROOT, f))).digest("hex").slice(0, 8);
const pages = ["index.html", "projects/kashmiri-nmt.html"];
for (const page of pages) {
  const path = join(ROOT, page);
  const html = readFileSync(path, "utf8").replace(
    /href="((?:\.\.\/)?css\/(style|print)\.css)(\?v=[0-9a-f]+)?"/g,
    (_, href, name) => `href="${href.replace(/\?.*$/, "")}?v=${hash(`css/${name}.css`)}"`,
  );
  writeFileSync(path, html);
}
console.log("stamped", pages.join(", "));

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseHTML } from "linkedom";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** Site-relative paths of every HTML page that ships. */
export function htmlFiles() {
  return ["index.html", "projects/kashmiri-nmt.html"].filter((p) =>
    existsSync(join(ROOT, p)),
  );
}

/** Raw text of a shipped HTML file. */
export function readHtml(relativePath) {
  return readFileSync(join(ROOT, relativePath), "utf8");
}

/** Parsed document for a shipped HTML file. */
export function loadDoc(relativePath) {
  return parseHTML(readHtml(relativePath)).document;
}

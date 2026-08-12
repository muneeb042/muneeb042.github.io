import { test } from "node:test";
import assert from "node:assert/strict";
import { pickCurrent } from "../js/nav.js";

test("picks the most visible section", () => {
  const current = pickCurrent([
    { id: "index", ratio: 0.1, top: -400 },
    { id: "research", ratio: 0.8, top: 20 },
    { id: "projects", ratio: 0.2, top: 700 },
  ]);
  assert.equal(current, "research");
});

test("ties break towards the section nearer the top of the viewport", () => {
  const current = pickCurrent([
    { id: "research", ratio: 0.5, top: 300 },
    { id: "projects", ratio: 0.5, top: 40 },
  ]);
  assert.equal(current, "projects");
});

test("returns null when nothing is visible", () => {
  assert.equal(pickCurrent([]), null);
  assert.equal(pickCurrent([{ id: "index", ratio: 0, top: 900 }]), null);
});

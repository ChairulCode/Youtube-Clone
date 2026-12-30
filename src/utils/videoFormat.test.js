import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPublishedAt, formatViews } from "./videoFormat.js";

test("formatViews returns null for invalid or non-positive values", () => {
  for (const value of [null, 0, -1, "not a number"]) {
    assert.equal(formatViews(value), null);
  }
});

test("formatViews formats positive counts as Indonesian compact text", () => {
  const expected = new Intl.NumberFormat("id-ID", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(1234);

  assert.equal(formatViews(1234), `${expected} x ditonton`);
});

test("formatPublishedAt handles invalid dates and relative day labels", () => {
  const originalNow = Date.now;
  Date.now = () => Date.parse("2026-08-02T00:00:00Z");

  try {
    assert.equal(formatPublishedAt(null), null);
    assert.equal(formatPublishedAt("not a date"), null);
    assert.equal(formatPublishedAt("2026-08-01T00:00:00Z"), "kemarin");
    assert.equal(formatPublishedAt("2026-08-03T00:00:00Z"), "besok");
  } finally {
    Date.now = originalNow;
  }
});

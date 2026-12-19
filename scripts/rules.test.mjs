import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { guidance } from "./public-help.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const load = createJiti(import.meta.url, { alias: { "@": root }, interopDefault: false });
const { rules } = load("../lib/rules.ts");
const { LOCALE_SEGMENT_TO_CODE } = load("../lib/site-locale-routing.ts");
const { dateModifiedFor } = load("../lib/content-dates.ts");
const sitemap = load("../app/sitemap.ts")
  .default()
  .map((entry) => new URL(entry.url).pathname);

test("the app's external rules page has a public path in every locale", () => {
  assert.ok(guidance.includes("/rules"));
  assert.equal(LOCALE_SEGMENT_TO_CODE.en, "en");
  assert.equal(rules.en.title, "PopOut Rules");
  assert.equal(dateModifiedFor("/rules"), "2026-09-14");
  for (const segment of Object.keys(LOCALE_SEGMENT_TO_CODE)) {
    assert.equal(sitemap.filter((p) => p === "/" + segment + "/rules").length, 1);
  }
});

function structure(value) {
  if (typeof value === "string") {
    assert.ok(value.trim());
    return "text";
  }
  if (value === null) return null;
  if (Array.isArray(value)) {
    assert.ok(value.length);
    return value.map(structure);
  }
  return Object.entries(value).map(([key, item]) => [key, key === "kind" ? item : structure(item)]);
}

for (const locale of Object.values(LOCALE_SEGMENT_TO_CODE)) {
  test(
    locale + " includes all trading and community rules, reporting and language precedence",
    () => {
      const doc = rules[locale];
      assert.deepEqual(structure(doc), structure(rules.en));
      assert.equal(Object.keys(doc.trading.sections).length, 6);
      assert.equal(Object.keys(doc.community.sections).length, 6);
      assert.match(doc.community.sections.reporting.paragraphs.join(" "), /000/);
      assert.ok(doc.closingNote.trim());
    },
  );
}

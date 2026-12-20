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
  assert.equal(dateModifiedFor("/rules"), "2026-12-20");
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

const appealTerms = {
  en: ["once", "restore", "stays in place"],
  ko: ["한 번", "복원", "유지"],
  "zh-Hans": ["一次", "恢复", "维持"],
  "zh-Hant": ["一次", "恢復", "維持"],
  ja: ["1回", "復元", "制限が続きます"],
  vi: ["một lần", "khôi phục", "vẫn có hiệu lực"],
  fr: ["une fois", "rétablissons", "reste en vigueur"],
  es: ["una vez", "restauramos", "se mantiene"],
};

test("each locale explains one Community post appeal and both outcomes", () => {
  for (const [locale, doc] of Object.entries(rules)) {
    const { animalsPlants, governmentProperty, digitalGoods } = doc.trading.sections;
    assert.doesNotMatch(
      animalsPlants.blocks[1].body,
      /Victoria|빅토리아|维多利亚|維多利亞|ビクトリア/i,
    );
    assert.match(governmentProperty.blocks[2].body, /myki.*e-TAG/);
    assert.match(digitalGoods.blocks.at(-1).body, /PopOut Market/);
    const appeal = doc.community.sections.whatHappens.paragraphs[2];
    for (const term of appealTerms[locale]) assert.ok(appeal.includes(term), locale + " " + term);
  }
});

test("moderation describes possible restrictions without promising automatic escalation", () => {
  const [action, serious, appeal] = rules.en.community.sections.whatHappens.paragraphs;
  assert.match(action, /can hide/);
  assert.doesNotMatch(action, /first time|for longer each time/i);
  assert.match(serious, /immediately/);
  assert.match(appeal, /Community post/);
  assert.doesNotMatch(appeal, /any decision/);
});

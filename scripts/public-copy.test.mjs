import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = fileURLToPath(new URL("../", import.meta.url));
const load = createJiti(import.meta.url, { alias: { "@": root } });
const { whyPopoutCopy } = load("../lib/why-popout-copy.ts");
const { LOCALES } = load("../lib/site-i18n.ts");
const { INDEXABLE_PATHS } = load("../lib/content-dates.ts");

test("all Why PopOut translations agree with the operator handbook on the starting score", () => {
  const guide = JSON.parse(
    readFileSync(new URL("../lib/trust-handbook.json", import.meta.url), "utf8"),
  );
  const examples = guide.sections.flatMap((s) => s.paragraphs).join("\n");
  const match = examples.match(/^반영 기록 없음 → 내부 (\d+) · 신규 유저$/m);
  assert.ok(match, "Missing baseline example in the generated handbook");
  for (const { code } of LOCALES) {
    assert.equal(whyPopoutCopy[code].trust.match(/\d+/)?.[0], match[1], code);
  }
});

for (const path of ["/why-popout", "/help/no-show-bond", "/rules"]) {
  test(path + " has one authored content date", () => {
    const entries = INDEXABLE_PATHS.filter((item) => item.path === path);
    assert.equal(entries.length, 1);
    assert.equal(entries[0].freshness, "static");
    assert.match(entries[0].contentUpdated, /^\d{4}-\d{2}-\d{2}$/);
  });
}

test("all localized guidance sitemap dates match the date readers see", () => {
  const { LOCALE_SEGMENT_TO_CODE } = load("../lib/site-locale-routing.ts");
  const { dateModifiedFor } = load("../lib/content-dates.ts");
  const sitemap = load("../app/sitemap.ts").default();
  for (const path of ["/why-popout", "/help/no-show-bond", "/rules"]) {
    for (const segment of Object.keys(LOCALE_SEGMENT_TO_CODE)) {
      const target = "/" + segment + path;
      const matches = sitemap.filter((entry) => new URL(entry.url).pathname === target);
      assert.equal(matches.length, 1, target);
      assert.equal(
        matches[0].lastModified.toISOString().slice(0, 10),
        dateModifiedFor(path),
        target,
      );
    }
  }
});

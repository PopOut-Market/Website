import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createJiti } from "jiti";

const load = createJiti(import.meta.url, {
  jsx: { runtime: "automatic" },
  alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
});
const { ShopMatchSearch } = load("../components/admin/shop-match-search.tsx");
const { reviewFields, verification, reviewErrors, declineVerification } =
  load("../lib/shop-review.ts");

test("directory search starts empty and cannot submit before entering a name or address", () => {
  const html = renderToStaticMarkup(
    createElement(ShopMatchSearch, { disabled: false, selectedId: null }),
  );
  assert.match(html, /Shop name or address/);
  assert.match(html, /<input[^>]*minLength="2"[^>]*maxLength="100"/i);
  assert.match(html, /<button[^>]*disabled[^>]*>Search directory/);
  assert.doesNotMatch(html, /Use this existing shop/);
});

const form = {
  business: true,
  confirmed: true,
  channel: "  QA shop  ",
  source: " public directory ",
  method: "phone",
  date: "2026-01-01T12:30",
  notes: " checked ",
};
const now = new Date(form.date).getTime();

test("a directory match alone cannot authorise an approval", () => {
  assert.deepEqual(reviewErrors(form, true, now), []);
  for (const field of ["business", "confirmed", "source", "channel", "method", "date"]) {
    const missing =
      typeof form[field] === "boolean"
        ? false
        : field === "method" || field === "date"
          ? ""
          : "   ";
    assert.ok(reviewErrors({ ...form, [field]: missing }, true, now).length, field);
  }
  assert.ok(reviewErrors({ ...form, date: "bad" }, true, now).length);
  assert.ok(reviewErrors(form, true, now - 1).length);
});

test("saved verification survives a round trip and a decline omits the reviewer identity", () => {
  const saved = verification(form);
  assert.equal(saved.channel, "QA shop");
  assert.equal(saved.source, "public directory");
  assert.equal(saved.notes, "checked");
  assert.equal(reviewFields(saved).date, form.date);
  assert.deepEqual(declineVerification({ ...saved, reviewer_id: "prior" }, " correction "), {
    ...saved,
    notes: "correction",
  });
  assert.deepEqual(reviewErrors(reviewFields(null), false, now), []);
  assert.equal(declineVerification(null, "decline").application_confirmed, false);
});

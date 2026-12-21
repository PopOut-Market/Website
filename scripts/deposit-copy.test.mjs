import assert from "node:assert/strict";
import test from "node:test";

test("bond guidance explains optional holds and saved-card consent across eight locales", async () => {
  const { createJiti } = await import("jiti");
  const { depositCopy } = createJiti(import.meta.url)("../lib/deposit-copy.ts");
  assert.equal(Object.keys(depositCopy).length, 8);
  for (const locale of Object.values(depositCopy)) {
    const description = locale.sections[0].bullets[1];
    assert.match(description, /24/);
    assert.match(description, /Stripe/);
    assert.match(description, /A\$5|5 AUD/);
  }
});

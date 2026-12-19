import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const load = (path) =>
  readFileSync(new URL("../" + path, import.meta.url), "utf8").replace(/\s+/g, " ");
const policy = load("docs/PRIVACY_POLICY_WEBSITE_SOURCE.md");
const page = load("components/privacy-page-content.tsx")
  .replace(/<[^>]*>/g, " ")
  .replace(/\s+/g, " ");

test("the public policy mirrors the source on check-in choice, visibility and cleanup", () => {
  const details = policy.match(/## Location Verification and Check-ins (.*?) ---/);
  assert.ok(details, "Separate suburb verification from voluntary check-ins");
  assert.ok(page.includes(details[1]));
  for (const item of [
    /Effective Date: \d+ \w+ \d{4}/,
    /Version: \d+\.\d+/,
    /Location information[^;]+;/,
    /record arrivals[^;]+;/,
    /Original check-in records[^;]+;/,
  ]) {
    const match = policy.match(item);
    assert.ok(match, String(item));
    assert.ok(page.includes(match[0]), match[0]);
  }
  for (const text of [page, policy]) {
    assert.doesNotMatch(
      text,
      /limited to temporary GPS|do not track or store your location history/,
    );
    for (const phrase of [
      "Sending a message alone",
      "precise or approximate",
      "linked to your account",
      "coordinates or accuracy",
      "later of",
      "30 days after the decision",
      "For Secondhand meetups only",
      "tied directly to the appointment",
      "without the check-in coordinates, in the decision record",
      "negative trade review alone does not extend it",
      "check-in times to Stripe",
      "180 days from the start of the payment authorisation attempt",
      "within 200 metres",
      "do not copy the check-in coordinates",
    ]) {
      assert.ok(text.includes(phrase), phrase);
    }
  }
});

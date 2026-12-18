import assert from "node:assert/strict";
const staging = "https://yywerlbmbhckfvfoyfif.supabase.co";
const reads = new Set([
  "admin_list_pending_claims",
  "admin_list_nonreward_posts",
  "admin_list_housing_review",
  "admin_list_community_queue",
]);
const endpoint = "/rest/v1/rpc/";

export function allowedApproval(fixture, body) {
  return (
    /^QuestQA [a-f0-9]{12}$/.test(fixture.title) &&
    Number.isSafeInteger(fixture.claim) &&
    fixture.claim > 0 &&
    body?.p_claim_id === fixture.claim &&
    body.p_approve === true &&
    Object.keys(body).length === 2
  );
}

// A fresh, already authenticated QA page. Never click a row by position.
export async function checkRewards(page, origin, fixture, serverUrl) {
  assert.equal(serverUrl, staging);
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  let verified = false,
    submitted = false;
  await page.route("**/*", (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (![origin, staging].includes(url.origin)) return route.abort();
    if (["GET", "HEAD", "OPTIONS"].includes(req.method())) return route.continue();
    if (url.origin !== staging || req.method() !== "POST" || !url.pathname.startsWith(endpoint))
      return route.abort();
    const fn = url.pathname.slice(endpoint.length);
    if (reads.has(fn)) return route.continue();
    if (
      fn !== "admin_review_claim" ||
      !verified ||
      submitted ||
      !allowedApproval(fixture, req.postDataJSON())
    )
      return route.abort();
    submitted = true;
    return route.continue();
  });
  for (const name of ["invitations", "vouchers"]) {
    const response = page.waitForResponse((r) => r.url() === origin + "/api/admin/" + name);
    await page.goto(origin + "/admin-super/dashboard/" + name);
    const res = await response;
    assert.equal(res.status(), 200);
    const data = await res.json();
    if (name === "vouchers") {
      assert.ok(
        data.products.length > 0 &&
          data.products.every(
            (p) => Number.isInteger(p.remaining) && p.remaining >= 0 && p.remaining <= p.total,
          ),
      );
      assert.equal(
        data.products.reduce((n, p) => n + p.remaining, 0),
        data.remaining,
      );
      assert.ok(!/card_pin|in_store_number|online_number|card_link/.test(JSON.stringify(data)));
      await page.getByText("Ready stock", { exact: true }).first().waitFor();
      await page.locator("tbody tr").first().waitFor();
    } else {
      assert.ok(
        Array.isArray(data.links) &&
          data.links.some(
            (l) => l.source === fixture.owner && l.target === fixture.friend && l.paid,
          ),
      );
      await page.getByPlaceholder("Search referrer…").fill("QuestQA" + fixture.suffix);
      await page
        .getByText("QuestQA" + fixture.suffix, { exact: true })
        .first()
        .waitFor();
    }
    console.log("PASS · " + name);
  }
  await page.goto(origin + "/admin-super/dashboard/content/review");
  const row = page.getByRole("button").filter({ hasText: fixture.title });
  await row.click();
  await page.getByText(fixture.title, { exact: true }).last().waitFor();
  await page.getByText("Keep pays +10 coins · 0 of 6 used", { exact: true }).waitFor();
  verified = true;
  const decision = page.waitForResponse(
    (r) => r.url() === staging + endpoint + "admin_review_claim" && r.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Keep", exact: true }).click();
  const res = await decision;
  assert.equal(res.status(), 200);
  const receipt = await res.json();
  assert.ok(
    submitted &&
      receipt.claim_id === fixture.claim &&
      receipt.credited === true &&
      receipt.status === "approved",
  );
  await page.getByText("Kept · coins credited", { exact: true }).waitFor();
  console.log("PASS · one synthetic approval");
}

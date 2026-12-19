// Supply an isolated, signed-in staging Playwright page. Never save operator or applicant data.
import assert from "node:assert/strict";

export async function verifyShopDirectory(page, origin) {
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  const reads = new Set([
    "admin_list_shop_applications",
    "admin_get_shop_application",
    "find_shop_application_duplicates",
    "admin_search_shop_application_matches",
    "get_shop_public_profile",
  ]);
  const rpc = "/rest/v1/rpc/";
  const staging = "https://yywerlbmbhckfvfoyfif.supabase.co";
  await page.route("**/*", (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === staging && url.pathname.startsWith(rpc))
      return reads.has(url.pathname.slice(rpc.length)) ? route.continue() : route.abort();
    if (url.origin !== origin && url.origin !== staging) return route.abort();
    return ["GET", "HEAD", "OPTIONS"].includes(request.method()) ? route.continue() : route.abort();
  });
  const response = (name) =>
    page.waitForResponse(
      (r) => r.url().split("?")[0] === staging + rpc + name && r.request().method() === "POST",
    );
  await page.goto(origin + "/admin-super/dashboard/shop-requests", { timeout: 45000 });
  const candidates = page.getByRole("button").filter({ hasText: "New shop registration" });
  await candidates.first().waitFor();
  const check = page.getByRole("button", { name: "Check existing shops", exact: true });
  let found = false;
  for (let i = 0; i < (await candidates.count()); i++) {
    const loaded = response("admin_get_shop_application");
    await candidates.nth(i).click();
    const res = await loaded;
    assert.ok(res.ok());
    const app = await res.json();
    if (!app.is_new_shop) continue;
    if (app.is_own_application) {
      await page.getByText(/You submitted this application/).waitFor();
      assert.ok(await check.isDisabled());
      continue;
    }
    await check.click();
    found = true;
    break;
  }
  assert.ok(found, "Need an unreviewed QA application by another account");
  const field = page.getByLabel("Shop name or address");
  const search = page.getByRole("button", { name: "Search directory" });
  await field.fill(" x ");
  assert.ok(await search.isDisabled());
  async function lookup(text) {
    await field.fill(text);
    const result = response("admin_search_shop_application_matches");
    await search.click();
    const res = await result;
    assert.ok(res.ok());
    return res.json();
  }
  const rows = await lookup("pOpOuT manual maTch");
  const item = rows.find((row) => row.id === 57);
  assert.ok(item && item.name === "PopOut Manual Match Fixture");
  assert.deepEqual(Object.keys(item).sort(), ["address", "id", "managed", "name"]);
  const title = page.getByText("PopOut Manual Match Fixture · #57", { exact: true }).last();
  await title.waitFor();
  assert.ok((await lookup(item.address)).some((row) => row.id === 57));
  await title.waitFor();
  assert.equal((await lookup("NothingHereQA9815")).length, 0);
  await page
    .getByText(/No matches found/)
    .first()
    .waitFor();
  assert.ok(!(await title.isVisible()));
}

import { checkTrust, checkRefundHistory } from "./trust-operations.browser.mjs";
// Staging QA launcher supplies a short-lived browser session through a private
// pipe. No account login, session file, credentials in argv or screenshot.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { checkAdmin } from "./admin-operations.browser.mjs";

async function run() {
  const origin = "http://127.0.0.1:3037";
  const staging = "https://yywerlbmbhckfvfoyfif.supabase.co";
  const { reviewer, fixture, serverUrl } = JSON.parse(readFileSync(0, "utf8"));
  if (
    serverUrl !== staging ||
    !reviewer?.user?.id ||
    !fixture ||
    !(
      fixture.feedback?.length ||
      fixture.report ||
      fixture.reads ||
      fixture.system ||
      fixture.refundHistory ||
      fixture.trust ||
      fixture.preflight
    )
  )
    throw new Error();
  const claims = JSON.parse(
    Buffer.from(reviewer.access_token.split(".")[1], "base64url").toString(),
  );
  if (
    claims.iss !== staging + "/auth/v1" ||
    claims.sub !== reviewer.user.id ||
    claims.role !== "authenticated" ||
    !Number.isFinite(claims.exp) ||
    claims.exp * 1000 <= Date.now() + (fixture.preflight ? 600000 : 0)
  )
    throw new Error();
  const { chromium } = createRequire(import.meta.url)("playwright-core");
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const context = await browser.newContext({ serviceWorkers: "block" });
    if (fixture.preflight) {
      const response = await context.request.get(origin + "/api/admin/me", {
        headers: { Authorization: "Bearer " + reviewer.access_token },
        maxRedirects: 0,
        timeout: 15000,
      });
      if (!response.ok() || (await response.json()).userId !== reviewer.user.id) throw new Error();
      console.log("PASS · staging operator preflight");
      return;
    }
    const page = await context.newPage();
    await page.addInitScript(
      ({ expected, auth }) => {
        if (location.origin === expected && !sessionStorage.getItem("qa-initialized")) {
          localStorage.setItem("popout-admin-auth", JSON.stringify(auth));
          sessionStorage.setItem("qa-initialized", "1");
        }
      },
      { expected: origin, auth: reviewer },
    );
    page.setDefaultTimeout(40000);
    if (fixture.refundHistory)
      await checkRefundHistory(page, origin, fixture.refundHistory, staging);
    else if (fixture.trust) await checkTrust(page, origin, fixture.trust, staging);
    else await checkAdmin(page, origin, fixture, staging);
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  const at = String(error.stack).match(/(?:trust|admin)-operations\.(?:browser|run)\.mjs:\d+/)?.[0];
  console.error("Admin browser check failed", at ?? "before page verification");
  process.exitCode = 1;
});

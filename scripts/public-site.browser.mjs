/** Run with playwright-core and Chrome. No saved session or writes. */
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const live = process.argv.includes("--live");
const origin = live ? "https://www.popoutmarket.com.au" : "http://127.0.0.1:3040";
async function preview(token) {
  const res = await fetch(origin + "/l/" + token, {
    headers: { "user-agent": "facebookexternalhit/1.1" },
    redirect: "manual",
    signal: AbortSignal.timeout(30000),
  });
  assert.equal(res.status, 200);
  const body = await res.text();
  const title = /<meta property="og:title" content="([^"]+)"/i.exec(body)?.[1];
  assert.ok(title);
  return title;
}
let missingTitle;
const browser = await chromium.launch({ channel: "chrome", headless: true });
let failures = 0;
try {
  for (const width of [390, 1280]) {
    const context = await browser.newContext({
      viewport: { width, height: 850 },
      serviceWorkers: "block",
    });
    await context.route("**/*", (route) => {
      const req = route.request();
      const url = new URL(req.url());
      const readRpc =
        url.protocol === "https:" &&
        /^[a-z0-9]+\.supabase\.co$/.test(url.hostname) &&
        /^\/rest\/v1\/rpc\/(get_ranked_housing_feed|get_home_feed|get_post_detail(_v[23])?|get_post_view_count|get_user_listings|get_seller_other_posts)$/.test(
          url.pathname,
        );
      if (readRpc && ["OPTIONS", "POST"].includes(req.method())) return route.continue();
      if (
        ["font", "media"].includes(req.resourceType()) ||
        (req.resourceType() === "image" && !url.pathname.endsWith("/qr"))
      )
        return route.abort();
      if (req.headers()["next-router-prefetch"]) return route.abort();
      if (!["GET", "HEAD", "OPTIONS"].includes(req.method()) || url.origin !== origin)
        return route.abort();
      return route.continue();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(22000);
    async function visit(path, lang = "en") {
      if (live) await new Promise((resolve) => setTimeout(resolve, 1500));
      const res = await page.goto(origin + path, { waitUntil: "domcontentloaded", timeout: 65000 });
      if ([403, 429].includes(res.status()))
        throw new Error("host stopped checks: " + res.status());
      if (res.status() !== 200) console.error("HTTP", res.status());
      assert.equal(res.status(), 200);
      assert.equal(await page.locator("html").getAttribute("lang"), lang);
      await page.locator("body").waitFor();
      assert.ok((await page.title()).trim());
      assert.ok(
        !/Application error:|Internal Server Error/.test(await page.locator("body").innerText()),
      );
    }
    async function check(label, action) {
      try {
        await action();
        console.log("PASS", width, label);
      } catch (error) {
        if (error.message.startsWith("host stopped checks")) throw error;
        failures++;
        console.error("FAIL", width, label, error.name, error.stack?.match(/\.mjs:(\d+)/)?.[1]);
      }
    }
    for (const section of ["market", "housing"]) {
      await check(section, async () => {
        await visit("/en/" + section);
        const prefix = section === "market" ? "/en/market/p/" : "/en/housing/";
        const path = await page
          .locator('a[href^="' + prefix + '"]')
          .first()
          .getAttribute("href");
        assert.match(path, /^\/en\/(market\/p\/\d+|housing\/[a-f0-9-]{36})$/);
        await visit(path);
        assert.match(
          await page.locator("meta[name=robots]").first().getAttribute("content"),
          /noindex/,
        );
        await page.locator(section === "market" ? ".listing-title" : ".hd-summary").waitFor();
        if (width === 1280) {
          await page.waitForLoadState("load");
          const chat = page.locator(".listing-download").first();
          await chat.click();
          const qr = page.locator("dialog[open] .store-qr-code").first();
          // A server-rendered button can precede client hydration.
          try {
            await qr.waitFor({ timeout: 2500 });
          } catch {
            if (!(await qr.isVisible())) await chat.click();
          }

          await qr.waitFor();
          await page.waitForFunction(
            () => document.querySelector("dialog[open] .store-qr-code")?.naturalWidth > 0,
          );
          const src = await qr.getAttribute("src");
          assert.ok(
            section === "market"
              ? /^\/l\/[a-f0-9]{24}\/qr$/.test(src)
              : src === "/l/h-" + path.split("/").pop() + "/qr",
          );
          missingTitle ??= await preview("0".repeat(24));
          const code = src.split("/")[2];
          assert.ok(
            (await preview(code.toUpperCase())) !== missingTitle,
            "a visible post should have its own crawler card",
          );
          await page.locator("dialog[open] .store-qr-close").first().click();
        }
        const seller = page.locator('a[href^="/en/u/"]').first();
        if (await seller.count()) {
          const sellerPath = await seller.getAttribute("href");
          await visit(sellerPath);
          await page.locator("h1").first().waitFor();
          assert.match(
            await page.locator("meta[name=robots]").first().getAttribute("content"),
            /noindex/,
          );
          console.log("PASS", width, section, "seller");
        } else console.log("SKIP", width, section, "no public seller link");
      });
    }
    await check("download", async () => {
      await visit("/download/ko", "ko");
      for (const host of ["apps.apple.com", "play.google.com"])
        assert.ok(await page.locator('a[href*="' + host + '"]').count());
    });
    await check("contact", async () => {
      await visit("/ko/contact", "ko");
      await page.locator("form textarea").waitFor();
      assert.ok(await page.locator('form button[type="submit"]').count());
    });
    await check("invalid link", async () => {
      await visit("/l/not-a-code");
      assert.match(
        await page.locator("meta[name=robots]").first().getAttribute("content"),
        /noindex/,
      );
      assert.equal(await page.locator('a[href^="intent:"],a[href^="popout-market:"]').count(), 0);
    });
    await context.close();
  }
} finally {
  await browser.close();
}
if (failures) process.exitCode = 1;

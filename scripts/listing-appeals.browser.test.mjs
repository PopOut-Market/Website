// Run from the Website root with playwright-core and esbuild in NODE_PATH.
// Only the admin client is simulated. Bundle the real card and both domain adapters.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { build } = require("esbuild");
const { chromium } = require("playwright-core");
const { outputFiles } = await build({
  stdin: {
    resolveDir: process.cwd(),
    loader: "tsx",
    contents: `
    import { createRoot } from "react-dom/client";
    import { ListingAppealCard } from "./components/admin/listing-appeal-card";
    const root = createRoot(document.querySelector("main"));
    window.showCase = (housing, reply) => {
      window.calls = []; window.resolved = []; window.denied = false;
      window.reply = reply;
      root.render(<ListingAppealCard key={++window.serial} isOpen onToggle={()=>{}}
        onResolved={(id,message)=>window.resolved.push({id,message})}
        onUnauthorized={()=>window.denied=true}
        appeal={{appeal_id:17, restriction_id:2, post_id:housing?undefined:8,
          housing_listing_id:housing?"00000000-0000-4000-8000-000000000001":undefined,
          post_title:"Fixture", source:"manual", reason_code:"spam", internal_note:"Restriction evidence",
          body:"Please review", report_count:0, reports:[], appealed_at:"2026-01-01T00:00:00Z"}}/>);
    };
    window.serial=0;`,
  },
  bundle: true,
  write: false,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "isolated",
      setup(b) {
        b.onResolve({ filter: /admin-auth-browser-client$/ }, () => ({
          path: "qa",
          namespace: "qa",
        }));
        b.onLoad({ filter: /.*/, namespace: "qa" }, () => ({
          contents: `
        export function getAdminAuthBrowserClient(){
          return {rpc:async(name,args)=>{window.calls.push({name,args});return window.reply;}};
        }`,
        }));
      },
    },
  ],
});
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({ serviceWorkers: "block" });
  page.setDefaultTimeout(4000);
  await page.route("**/*", (route) => route.abort());
  await page.setContent("<main></main>");
  await page.addScriptTag({ content: outputFiles[0].text });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const uphold = button("Uphold — reinstate listing");
  for (const housing of [false, true]) {
    async function reset(data, error = null) {
      await page.evaluate(
        async (args) => {
          const previous = document.querySelector("main > *");
          window.showCase(...args);
          while (document.querySelector("main > *") === previous)
            await new Promise(requestAnimationFrame);
        },
        [housing, { data, error }],
      );
      await uphold.waitFor();
    }
    for (const data of [
      null,
      {},
      { changed: true, appeal_id: 18, uphold: true },
      { changed: true, appeal_id: 17, uphold: false },
    ]) {
      await reset(data);
      await uphold.click();
      await page.waitForFunction(() => window.calls.length === 1);
      assert.deepEqual(await page.evaluate(() => window.resolved), []);
      await page.getByText(/could not confirm/i).waitFor();
    }
    await reset({ changed: false });
    await uphold.click();
    await page.waitForFunction(() => window.resolved.length === 1);
    assert.match(await page.evaluate(() => window.resolved[0].message), /already resolved/);
    await reset(null, { message: "NOT_AUTHORIZED" });
    await uphold.click();
    await page.waitForFunction(() => window.denied);
    assert.deepEqual(await page.evaluate(() => window.resolved), []);
    for (const accepted of [true, false]) {
      await reset({ changed: true, appeal_id: 17, uphold: accepted });
      await page.getByText("Restriction evidence", { exact: true }).waitFor();
      if (accepted) await uphold.click();
      else {
        const decline = button(housing ? "Keep restricted" : "Decline appeal");
        await decline.click();
        assert.equal(await page.locator("textarea").count(), 0);
        await button("Cancel").click();
        assert.deepEqual(await page.evaluate(() => window.calls), []);
        await decline.click();
        await button("Confirm decline").click();
      }
      await page.waitForFunction(() => window.resolved.length === 1);
      const { calls, resolved } = await page.evaluate(() => ({
        calls: window.calls,
        resolved: window.resolved,
      }));
      assert.deepEqual(calls, [
        {
          name: housing ? "admin_resolve_housing_appeal" : "admin_resolve_appeal",
          args: { p_appeal_id: 17, p_uphold: accepted, ...(housing ? {} : { p_note: null }) },
        },
      ]);
      assert.equal(resolved[0].id, 17);
      assert.match(resolved[0].message, accepted ? /reinstated/ : /declined/);
    }
    console.log(
      "PASS",
      housing ? "Rentals" : "Secondhand",
      "appeal confirmation, decline, stale result, access and response validation",
    );
  }
} finally {
  await browser.close();
}

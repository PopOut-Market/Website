import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const load = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
});
const config = await load.import("../next.config.ts", { default: true });
const robots = await load.import("../app/robots.ts", { default: true });

test("only production publishes crawlable robots rules and omits the blanket noindex header", async () => {
  const previous = process.env.CONTEXT;
  try {
    for (const context of [
      undefined,
      "dev",
      "deploy-preview",
      "branch-deploy",
      "unexpected",
      "production",
    ]) {
      if (context === undefined) delete process.env.CONTEXT;
      else process.env.CONTEXT = context;

      const routes = await config.headers();
      const header = routes
        .find((route) => route.source === "/:path*")
        ?.headers.find(({ key }) => key.toLowerCase() === "x-robots-tag");
      const policy = robots();
      if (context === "production") {
        assert.equal(header, undefined);
        assert.equal(policy.rules.find((rule) => rule.userAgent === "*")?.allow, "/");
        assert.ok(policy.sitemap);
      } else {
        assert.equal(header?.value, "noindex, nofollow");
        assert.deepEqual(policy, { rules: { userAgent: "*", disallow: "/" } });
      }
    }
  } finally {
    if (previous === undefined) delete process.env.CONTEXT;
    else process.env.CONTEXT = previous;
  }
});

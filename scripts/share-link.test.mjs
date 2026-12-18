import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import QRCode from "qrcode";
const root = fileURLToPath(new URL("../", import.meta.url));
const load = createJiti(import.meta.url, { alias: { "@": root } });
const { GET: landing } = load("../app/l/[token]/route.ts");
const { GET: qr } = load("../app/l/[token]/qr/route.ts");
const token = "aB".repeat(12);
const request = (handler, code) =>
  handler(
    new Request("https://example.invalid/l/" + code, { headers: { "user-agent": "Mozilla/5.0" } }),
    { params: Promise.resolve({ token: code }) },
  );

test("uppercase address routes to the lowercase listing only after one unambiguous resolve", async (t) => {
  process.env.EXPO_PUBLIC_SUPABASE_URL = "https://storage.example";
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = "test-anon";
  const calls = [];
  t.mock.method(globalThis, "fetch", async (input, init) => {
    calls.push([new URL(input).pathname, JSON.parse(init.body)]);
    return Response.json([{ kind: "listing", target_id: "123" }]);
  });
  const response = await request(landing, token);
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), "/market/p/123");
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.deepEqual(calls, [
    ["/rest/v1/rpc/resolve_share_link", { p_share_token: token.toLowerCase() }],
  ]);
});
test("QR encodes the canonical www app target and rejects invalid paths", async () => {
  for (const code of [token, "H-00000000-0000-4000-8000-000000000001"]) {
    const response = await request(qr, code);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /^image\/svg\+xml/);
    const expected = await QRCode.toString(
      "https://www.popoutmarket.com.au/l/" + code.toLowerCase() + "?open=1",
      {
        type: "svg",
        errorCorrectionLevel: "M",
        margin: 2,
        color: { dark: "#000000", light: "#ffffff" },
      },
    );
    assert.equal(await response.text(), expected);
  }
  for (const code of ["x", "h-1", "../", "i-abcd", token + "?x"])
    assert.equal((await request(qr, code)).status, 404);
});

/** Local develop or the canonical public host only. Read metadata, never submit forms. */
import { guidance, guidanceErrors, missingGuidanceUrls } from "./public-help.mjs";

const live = process.argv.includes("--live");
const built = process.argv.includes("--built");
if (built && live) throw new Error("Choose either --built or --live");
const production = "https://www.popoutmarket.com.au";
const root = live ? production : built ? "http://127.0.0.1:3000" : "http://127.0.0.1:3040";
const languages = ["en", "ko", "zh-cn", "zh-tw", "ja", "fr", "vi", "es"];
const routes = [
  "",
  "/market",
  "/housing",
  "/privacy",
  "/terms",
  "/child-safety",
  "/delete-account",
  "/contact",
  "/faq",
  ...guidance,
];
const selected = built ? ["", ...guidance] : routes;
const paths = languages.flatMap((lang) => selected.map((route) => "/" + lang + route));
if (!built) {
  paths.push(
    "/en/comparison/gumtree",
    "/en/melbourne-suburbs/carlton",
    "/en/second-hand-books-melbourne",
  );
  // This directory uses a server-only reader. Public-key-only dev servers cannot load it.
  if (live || process.argv.includes("--with-guide")) {
    for (const prefix of ["en", "ko", "zh-cn", "zh-tw"])
      paths.push("/" + prefix + "/melbourne-cbd-asian-grocery-guide");
  } else console.log("SKIP grocery guide (requires server-side shop reader)");
}
const options = () => ({
  redirect: "manual",
  headers: { "user-agent": "PopOut Public QA", "accept-language": "en" },
  signal: AbortSignal.timeout(60000),
});
let failures = 0;
let checked = 0;
for (const path of paths) {
  const locale = path.split("/")[1];
  const lang = { "zh-cn": "zh-Hans", "zh-tw": "zh-Hant" }[locale] ?? locale;
  try {
    const res = await fetch(root + path, options());
    const body = await res.text();
    const errors = guidanceErrors(path, body);
    if (res.status === 200 && guidance.some((suffix) => path.endsWith(suffix))) {
      const ogUrl = /<meta[^>]*property="og:url"[^>]*content="([^"]+)"/i.exec(body)?.[1];
      if (!ogUrl || new URL(ogUrl, root).pathname !== path) errors.push("share URL");
    }
    const canonical = /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i.exec(body)?.[1];
    const noindex = /<meta[^>]*name="robots"[^>]+content="[^"]*noindex/i.test(body);
    if (res.status !== 200 || body.includes("NEXT_HTTP_ERROR_FALLBACK;404"))
      errors.push("HTTP " + res.status);
    if (!body.includes('<html lang="' + lang + '"') || !/<title>[^<]+<\/title>/.test(body))
      errors.push("language/title");
    if (path.endsWith("/delete-account")) {
      if (!noindex) errors.push("account deletion must be noindex");
    } else {
      if (!canonical || new URL(canonical, root).pathname !== path) errors.push("canonical");
      const alternates = [...body.matchAll(/<link[^>]+hrefLang="([^"]+)"/gi)].map((m) => m[1]);
      if (
        !alternates.includes("x-default") ||
        new Set(alternates).size < (path.includes("grocery-guide") ? 5 : 9)
      )
        errors.push("alternates");
      if (live && (noindex || /noindex/i.test(res.headers.get("x-robots-tag") ?? "")))
        errors.push("unexpected noindex");
    }
    checked++;
    if (errors.length) {
      failures++;
      console.error(path, errors.join(", "));
    }
    if (res.status === 429 || res.status === 403) break;
  } catch (error) {
    failures++;
    console.error(path, error.name);
  }
  if (live) await new Promise((resolve) => setTimeout(resolve, 700));
}
console.log({ checked, expected: paths.length, failures });
if (checked === paths.length) {
  const res = await fetch(root + "/sitemap.xml", options());
  const origin = live ? production : undefined;
  const missing = missingGuidanceUrls(await res.text(), languages, origin);
  if (res.status !== 200 || missing.length) {
    console.error("Sitemap HTTP", res.status, "missing guidance URLs", missing);
    process.exitCode = 1;
  } else console.log("PASS sitemap ·", languages.length * guidance.length, "guidance URLs");
}
if (failures || checked !== paths.length) process.exitCode = 1;

// Existing mobile builds open the apex host. The corresponding www responses were checked above.
if (live && checked === paths.length) {
  for (const path of ["/en/rules", "/en/terms", "/en/privacy"]) {
    const res = await fetch("https://popoutmarket.com.au" + path, options());
    await res.body?.cancel();
    if (![301, 308].includes(res.status) || res.headers.get("location") !== production + path) {
      console.error(path, "unexpected app link redirect", res.status);
      process.exitCode = 1;
    } else console.log("PASS app redirect", path);
    if ([403, 429].includes(res.status)) break;
  }
}

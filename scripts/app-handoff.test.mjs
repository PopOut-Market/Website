import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
const load = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
});
const { openInApp, phonePlatform, watchAppHandoff } = load("../lib/open-in-app.ts");
const { androidIntentUrl, appSchemeUrl } = load("../lib/share-link/app-link.ts");
// Captured from the failing iPhone Messenger session (no device identifier).
const messenger579 =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/24B156 [FBAN/FBIOS;FBAV/579.0.0.23.106;FBBV/1068430635;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/27.2.1;FBSS/3;FBCR/;FBID/phone;FBLC/en_AU;FBOP/80]";
const token = "a".repeat(24);

function browser(t, ua, throws = false) {
  const doc = new EventTarget();
  doc.visibilityState = "visible";
  const win = new EventTarget();
  const timers = new Map();
  const destinations = [];
  let sequence = 0;
  win.setTimeout = (fn) => {
    timers.set(++sequence, fn);
    return sequence;
  };
  win.clearTimeout = (id) => timers.delete(id);
  win.location = {
    set href(value) {
      destinations.push(value);
      if (throws) throw Error("Blocked");
    },
  };
  const originals = new Map();
  for (const [name, value] of Object.entries({
    window: win,
    document: doc,
    navigator: { userAgent: ua, platform: "iPhone", maxTouchPoints: 1 },
  })) {
    originals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, { configurable: true, value });
  }
  t.after(() => {
    for (const [key, value] of originals) {
      if (value) Object.defineProperty(globalThis, key, value);
      else delete globalThis[key];
    }
  });
  return {
    doc,
    win,
    timers,
    destinations,
    tick: () => {
      for (const fn of [...timers.values()]) fn();
    },
  };
}

test("Facebook/Messenger target the associated HTTPS URL without automatic store navigation", (t) => {
  const b = browser(t, messenger579);
  openInApp(token, "ios", "ko");
  assert.equal(b.destinations[0], `https://www.popoutmarket.com.au/l/${token}?open=1&lang=ko`);
  b.tick();
  assert.equal(b.destinations.length, 1);
});
test("other embedded iOS browsers retain the original app attempt without automatic store navigation", (t) => {
  const b = browser(t, "iPhone Instagram");
  openInApp(token, "ios");
  b.tick();
  assert.deepEqual(b.destinations, [`popout-market://l/${token}`]);
});
test("ignored Android intents stay on recovery; handled fallbacks return to recovery", (t) => {
  const b = browser(t, "Android; wv) Chrome/132");
  openInApp(token, "android");
  b.tick();
  assert.equal(b.destinations.length, 1);
  assert.match(b.destinations[0], /package=au.com.popoutmarket;/);
  assert.ok(
    b.destinations[0].includes(
      encodeURIComponent(`https://www.popoutmarket.com.au/l/${token}?open=1&lang=en`),
    ),
  );
});
test("normal browsers still send a visible failed handoff to their store", (t) => {
  const b = browser(t, "iPhone Version/18 Mobile Safari/605");
  openInApp(token, "ios");
  b.doc.dispatchEvent(new Event("visibilitychange")); // visible event must not consume the listener
  b.tick();
  assert.match(b.destinations[1], /^https:\/\/apps.apple.com/);
  assert.equal(b.timers.size, 0);
});
test("app handoff or backgrounding cancels store redirection even after returning", (t) => {
  const b = browser(t, "iPhone Version/18 Mobile Safari/605");
  openInApp(token, "ios");
  b.doc.dispatchEvent(new Event("visibilitychange"));
  b.doc.visibilityState = "hidden";
  b.doc.dispatchEvent(new Event("visibilitychange"));
  b.doc.visibilityState = "visible";
  b.doc.dispatchEvent(new Event("visibilitychange"));
  b.tick();
  assert.equal(b.destinations.length, 1);
});
test("closing, unmounting or navigating away cancels pending store navigation", (t) => {
  const b = browser(t, "iPhone Version/18 Mobile Safari/605");
  openInApp(token, "ios")();
  b.tick();
  assert.equal(b.destinations.length, 1);
  openInApp(token, "ios");
  b.win.dispatchEvent(new Event("pagehide"));
  b.tick();
  assert.equal(b.destinations.length, 2);
});
test("synchronous navigation rejection does not crash the recovery UI", (t) => {
  const b = browser(t, "iPhone Version/18 Mobile Safari/605", true);
  assert.doesNotThrow(() => openInApp(token, "ios"));
  assert.equal(b.timers.size, 0);
});
test("native targets reject malformed tokens and preserve housing paths", () => {
  for (const bad of ["x", "a#Intent;evil", "h-invalid"]) {
    assert.equal(appSchemeUrl(bad), null);
    assert.equal(androidIntentUrl(bad), null);
  }
  const housing = "h-00000000-0000-4000-8000-000000000001";
  assert.equal(appSchemeUrl(housing), `popout-market://l/${housing}`);
});
test("iPad desktop user agents still use the phone recovery", (t) => {
  browser(t, "Macintosh Safari/605");
  Object.assign(navigator, { platform: "MacIntel", maxTouchPoints: 5 });
  assert.equal(phonePlatform(), "ios");
});

test("ordinary Android app confirmation is not interrupted by an automatic timer", (t) => {
  const b = browser(t, "Android Firefox/140");
  openInApp(token, "android");
  assert.equal(b.timers.size, 0);
  b.tick();
  assert.equal(b.destinations.length, 1);
  assert.ok(
    b.destinations[0].includes(
      encodeURIComponent("https://play.google.com/store/apps/details?id=au.com.popoutmarket"),
    ),
  );
});

const { middleware } = load("../middleware.ts");
const { NextRequest } = load("next/server");
const { APP_HANDOFF_ORIGIN } = load("../lib/share-link/facebook-handoff.ts");

test("Facebook detail routing loads the same post off the associated host before the button tap", () => {
  for (const locale of ["en", "ko", "zh-cn", "zh-tw", "ja", "vi", "fr", "es"]) {
    for (const path of ["market/p/3624", "housing/00000000-0000-4000-8000-000000000001"]) {
      for (const ua of [
        messenger579,
        "iPhone FBAN/FBIOS;FBAV/579",
        "iPhone Messenger",
        "FBAN/MessengerForiOS",
      ]) {
        const suffix = `/${locale}/${path}?source=share`;
        const response = middleware(
          new NextRequest("https://www.popoutmarket.com.au" + suffix, {
            headers: { "user-agent": ua },
          }),
        );
        assert.equal(response.status, 307);
        assert.equal(response.headers.get("location"), APP_HANDOFF_ORIGIN + suffix);
        assert.match(response.headers.get("cache-control"), /no-store/);
        assert.match(response.headers.get("vary"), /User-Agent/);
        const landed = middleware(
          new NextRequest(APP_HANDOFF_ORIGIN + suffix, { headers: { "user-agent": ua } }),
        );
        assert.equal(landed.headers.get("location"), null);
      }
    }
  }
});
test("Facebook routing excludes previews, other messengers, Android, APIs and association files", () => {
  for (const ua of [
    "facebookexternalhit/1.1",
    "iPhone Instagram FBAN/Instagram",
    "iPhone KakaoTalk",
    "iPhone Line/15",
    "iPhone MicroMessenger",
    "iPhone WhatsApp",
    "iPhone Version/18 Safari/605",
    "Android FB_IAB/FB4A",
  ]) {
    const response = middleware(
      new NextRequest("https://www.popoutmarket.com.au/en/market/p/3624", {
        headers: { "user-agent": ua },
      }),
    );
    assert.equal(response.headers.get("location"), null, ua);
  }
  for (const path of [
    "/api/post",
    "/l/" + token,
    "/.well-known/apple-app-site-association",
    "/en/market",
    "/en/housing",
    "/en/download",
    "/admin",
    "/_next/static/file.js",
  ]) {
    const response = middleware(
      new NextRequest("https://www.popoutmarket.com.au" + path, {
        headers: { "user-agent": "iPhone FBAN/FBIOS" },
      }),
    );
    assert.equal(response.headers.get("location"), null, path);
  }
});
test("a blocked native anchor reveals recovery; successful handoff cancels it", (t) => {
  const b = browser(t, "iPhone FBAN/FBIOS");
  let shown = 0;
  watchAppHandoff(() => shown++);
  b.tick();
  assert.equal(shown, 1);
  watchAppHandoff(() => shown++);
  b.doc.visibilityState = "hidden";
  b.doc.dispatchEvent(new Event("visibilitychange"));
  b.doc.visibilityState = "visible";
  b.tick();
  assert.equal(shown, 1);
  watchAppHandoff(() => shown++)();
  b.tick();
  assert.equal(shown, 1);
  assert.equal(b.destinations.length, 0);
});

test("a slow successful launch dismisses recovery after it has appeared", (t) => {
  const b = browser(t, "iPhone FBAN/FBIOS");
  let visible = false;
  watchAppHandoff(
    () => {
      visible = true;
    },
    () => {
      visible = false;
    },
  );
  b.tick();
  assert.equal(visible, true);
  b.doc.visibilityState = "hidden";
  b.doc.dispatchEvent(new Event("visibilitychange"));
  b.doc.visibilityState = "visible";
  b.tick();
  assert.equal(visible, false);
});

const { GET: landing } = load("../app/l/[token]/route.ts");
function invitePage(ua, query = "", token = "i-Qa77") {
  return landing(
    new Request("https://www.popoutmarket.com.au/l/" + token + query, {
      headers: { "user-agent": ua },
    }),
    { params: Promise.resolve({ token }) },
  );
}

test("invite links keep the code on Android, including the Play install referrer", async () => {
  const android = "Mozilla/5.0 (Linux; Android 15) Chrome/130 Mobile Safari/537.36";
  const page = await invitePage(android, "?lang=ko");
  const html = await page.text();
  assert.doesNotMatch(html, /게시물 링크/);
  assert.ok(html.includes("초대 코드 <bdi>QA77</bdi>"));
  assert.match(html, /intent:\/\/l\/i-qa77#/);
  assert.match(html, /referrer=invite_code%3DQA77/);
  const fallback = await invitePage(android, "?open=1");
  assert.equal(fallback.status, 302);
  const url = new URL(fallback.headers.get("location"));
  assert.equal(url.hostname, "play.google.com");
  assert.equal(url.searchParams.get("referrer"), "invite_code=QA77");
});

test("invite previews and shared browser cards carry all eight languages", async () => {
  for (const lang of ["en", "ko", "zh-Hans", "zh-Hant", "ja", "vi", "fr", "es"]) {
    for (const ua of ["facebookexternalhit/1.1", "Mozilla/5.0"]) {
      const res = await invitePage(ua, "?lang=" + lang);
      assert.equal(res.status, 200);
      const body = await res.text();
      assert.ok(body.includes('<html lang="' + lang + '">'));
      assert.match(body, /property="og:title" content="[^"]*QA77/);
      assert.match(body, /<h1[^>]*>[^<]*(?:<bdi>)?QA77/);
      if (ua === "Mozilla/5.0") {
        assert.match(body, /apps\.apple\.com/);
        assert.match(body, /referrer=invite_code%3DQA77/);
      }
    }
  }
});

test("iOS keeps the invitation across the landing hop and malformed tokens stay generic", async () => {
  const ios =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Mobile Safari/604.1";
  const res = await invitePage(ios, "?lang=fr");
  assert.equal(res.status, 307);
  assert.match(res.headers.get("location"), /\/l\/i-qa77\?lang=fr$/);
  const invalid = await invitePage("Mozilla/5.0 (Linux; Android 15)", "?open=1", "i-qa777");
  assert.equal(invalid.status, 200);
  assert.doesNotMatch(await invalid.text(), /referrer=|intent:\/\//);
});

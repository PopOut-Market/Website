import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = fileURLToPath(new URL("../", import.meta.url));
const load = createJiti(import.meta.url, { alias: { "@": root } });
const { GET: landing } = load("../app/l/[token]/route.ts");
const { GET: photo } = load("../app/l/[token]/photo/route.ts");
const { getPublicHousingListing } = load("../lib/supabase/public-housing.ts");
const { availableHousingRents, rentList } = load("../lib/housing-rent.ts");
const share = "h-00000000-0000-4000-8000-000000000001";
const rent = "h-00000000-0000-4000-8000-000000000002";
const item = "a".repeat(24);
const community = "b".repeat(24);

test("weekly rents are fixed figures from available rooms, couples' apart, never a range", () => {
  const rooms = [
    { taken: true, rent_cents: 1000 },
    { available_until: "2026-11-30", rent_cents: 2000 },
    {
      available_until: "2026-12-01",
      rent_cents: 32000,
      two_people_ok: true,
      couple_rent_cents: 48000,
    },
    { rent_cents: 38000, two_people_ok: false, couple_rent_cents: 62000 },
    { rent_cents: 38000 },
    { rent_cents: null },
  ];
  assert.deepEqual(availableHousingRents("rooms", rooms, "2026-12-01"), {
    single: [32000, 38000],
    couple: [48000],
  });
  assert.deepEqual(availableHousingRents("entire", rooms, "2026-12-01"), {
    single: [32000, 38000],
    couple: [],
  });
  assert.equal(availableHousingRents("rooms", rooms.slice(0, 2), "2026-12-01"), null);

  const dollars = (cents) => `$${cents / 100}`;
  assert.equal(rentList([32000, 38000], dollars), "$320 · $380");
  assert.equal(rentList([30000, 32000, 38000, 45000], dollars), "$300 · $320 · $380 …");
  assert.ok(!/–|-\s*\$/.test(rentList([30000, 45000], dollars)), "a list, not a range");
});

test("share handler HTML, native targets and anonymous photo access", async (t) => {
  process.env.EXPO_PUBLIC_SUPABASE_URL = "https://storage.example";
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = "test-anon";
  const rows = new Map(
    [share, rent].map((token) => [
      token.slice(2),
      {
        id: token.slice(2),
        kind: token === share ? "rooms" : "entire",
        suburb_name: "Carlton",
        bedrooms: 2,
        bathrooms: 1,
        availability: "available",
        photos: [{ path: token + "/cover.jpg" }],
        description: "Public description",
        description_locale: "en",
        description_translations: { "zh-Hans": "房源说明" },
        lister: { nickname: "PRIVATE_SENTINEL" },
      },
    ]),
  );
  const calls = [];
  let enabled = true;
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const path = new URL(input).pathname;
    calls.push(path);
    const args = JSON.parse(init.body || "{}");
    let data;
    if (path.endsWith("/housing_enabled")) data = enabled;
    else if (path.endsWith("/get_housing_detail_v13")) data = rows.get(args.p_id) ?? null;
    else if (path.includes("/storage/v1/object/sign/housing_upload_images/")) {
      data = { signedURL: path.replace("/storage/v1", "") + "?token=test" };
    } else if (path.endsWith("/resolve_share_link")) {
      data = [
        args.p_share_token === item
          ? { kind: "listing", target_id: 3624 }
          : { kind: "community_post", target_id: 77 },
      ];
    } else if (
      path.endsWith("/get_share_preview") ||
      path.endsWith("/get_community_share_preview")
    ) {
      data = [
        {
          title: "Legacy title",
          price_cents: 2500,
          suburb_name: "Carlton",
          photo_path: "cover.webp",
        },
      ];
    } else throw Error(path);
    return Response.json(data);
  });
  const detail = await getPublicHousingListing(share.slice(2), "zh-Hans");
  assert.equal(detail.description, "房源说明");
  assert.equal(detail.descriptionLocale, "zh-Hans");
  assert.equal(detail.rent, null);
  assert.ok(!JSON.stringify(detail).includes("PRIVATE_SENTINEL"));
  assert.equal(
    (await getPublicHousingListing(share.slice(2), "ja")).description,
    "Public description",
  );
  async function request(token, ua = "Twitterbot", handler = landing, query = "") {
    const result = await handler(
      new Request("https://example.test/l/" + token + query, {
        headers: { "user-agent": ua },
      }),
      { params: Promise.resolve({ token }) },
    );
    assert.match(result.headers.get("cache-control"), /no-store/);
    return result;
  }
  // A person without the app gets the listing's own page on this site: a redirect,
  // or, in chat browsers whose preview fetcher shares their user agent, the card
  // with a Refresh so the chat keeps its preview (in-app browsers are checked below).
  for (const [token, page] of [
    [share, "/housing/" + share.slice(2)],
    [rent, "/housing/" + rent.slice(2)],
    [item, "/market/p/3624"],
  ]) {
    for (const ua of [
      "iPhone Version/18.0 Mobile Safari/605",
      "Android Chrome/132",
      "Mozilla/5.0 Macintosh",
    ]) {
      const response = await request(token, ua);
      assert.equal(response.status, 302);
      assert.equal(response.headers.get("location"), page);
    }
    // `?open=1` (the hand-off button, a computer's QR code) reaches the site only
    // when the phone has no app to take it: its store.
    for (const [ua, store] of [
      [
        "iPhone Version/18.0 Mobile Safari/605",
        "https://apps.apple.com/au/app/popout/id6761421626",
      ],
      ["Android Chrome/132", "https://play.google.com/store/apps/details?id=au.com.popoutmarket"],
    ]) {
      const response = await request(token, ua, landing, "?open=1");
      assert.equal(response.status, 302);
      assert.equal(response.headers.get("location"), store);
    }
  }

  // Community posts have no page on this site, so they keep the app hand-off.
  const canonical = "https://www.popoutmarket.com.au/l/" + community;
  const messenger = {
    headers: {
      "user-agent":
        "Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/24B156 [FBAN/FBIOS;FBAV/579.0.0.23.106;FBBV/1068430635;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/27.2.1;FBSS/3;FBCR/;FBID/phone;FBLC/en_AU;FBOP/80]",
    },
  };
  const ctx = { params: Promise.resolve({ token: community }) };
  const entry = await landing(new Request(canonical, messenger), ctx);
  assert.equal(entry.status, 307);
  const landingUrl = entry.headers.get("location");
  assert.equal(new URL(landingUrl).hostname, "glittery-queijadas-6dd48c.netlify.app");
  const document = await landing(new Request(landingUrl, messenger), ctx);
  assert.equal(document.status, 200);
  assert.ok((await document.text()).includes(`href="${canonical}?open=1"`));
  for (const ua of ["iPhone Instagram", "iPhone MicroMessenger", "iPhone KakaoTalk"]) {
    const options = { headers: { "user-agent": ua } };
    const first = await landing(new Request(canonical, options), ctx);
    assert.equal(first.status, 200);
    assert.ok((await first.text()).includes('property="og:title"'));
    assert.equal(first.headers.get("refresh"), "0; url=" + landingUrl);
    const moved = await landing(new Request(landingUrl, options), ctx);
    assert.equal(moved.headers.get("refresh"), null);
    assert.ok((await moved.text()).includes(`href="${canonical}?open=1"`));
    const store = await landing(new Request(canonical + "?open=1", options), ctx);
    assert.equal(store.status, 200);
    assert.equal(store.headers.get("location"), null);
    assert.match(await store.text(), /<footer>.*apps.apple.com/);
  }
  const recovery = await landing(new Request(canonical + "?open=1", messenger), ctx);
  assert.equal(recovery.status, 302);
  assert.equal(
    recovery.headers.get("location"),
    "https://apps.apple.com/au/app/popout/id6761421626",
  );
  // Failed native targets retain explicit store actions and the exact post URL.
  for (const token of [share, rent, item, community]) {
    for (const ua of [
      "iPhone FBAN/MessengerForiOS",
      "iPhone Instagram",
      "Android; wv) Chrome/132",
      "Android FB_IAB/FB4A",
    ]) {
      const blocked = await request(token, ua, landing, "?open=1&lang=ko");
      if (ua.includes("FBAN/MessengerForiOS")) {
        assert.equal(blocked.status, 302);
        assert.equal(
          blocked.headers.get("location"),
          "https://apps.apple.com/au/app/popout/id6761421626",
        );
        continue;
      }
      assert.equal(blocked.status, 200);
      assert.equal(blocked.headers.get("location"), null);
      const html = await blocked.text();
      assert.match(html, /<html lang="ko">/);
      assert.match(html, /readonly value=/);
      assert.doesNotMatch(html, /class="action" href=/);
      assert.ok(html.includes(`/l/${token}`));
      assert.ok(html.includes(ua.includes("Android") ? "play.google.com" : "apps.apple.com"));
    }
  }
  const crawler = await landing(
    new Request(canonical, { headers: { "user-agent": "facebookexternalhit" } }),
    ctx,
  );
  assert.equal(crawler.status, 200);
  for (const token of [share, rent]) {
    for (const ua of [
      "Twitterbot",
      "KakaoTalk iPhone",
      "KakaoTalk Android",
      "MicroMessenger iPhone",
      "MicroMessenger Android",
    ]) {
      const response = await request(token, ua);
      assert.equal(response.status, 200);
      const html = await response.text();
      const title =
        token === share ? "Room for rent in Carlton" : "Whole place for rent in Carlton";
      assert.ok(html.includes(`property="og:title" content="${title}"`));
      assert.match(html, /property="og:description" content="2 bedrooms · 1 bathroom"/);
      assert.ok(html.includes(`/l/${token}/photo"`));
      assert.ok(!html.includes("PRIVATE_SENTINEL"));
      // The chat browsers move on to the listing page; the crawler stays on the card.
      assert.equal(
        response.headers.get("refresh"),
        ua === "Twitterbot" ? null : "0; url=/housing/" + token.slice(2),
      );
    }
  }
  {
    const token = community;
    for (const ua of [
      "KakaoTalk Android",
      "Android FB_IAB/FB4A",
      "Android Chrome/132",
      "iPhone Safari/605",
    ]) {
      const html = await (await request(token, ua)).text();
      assert.ok(html.includes("View post in PopOut</a>"));
      assert.ok(html.includes(`/l/${token}`) || html.includes(`://l/${token}`));
      assert.doesNotMatch(html, /<script\b|http-equiv=["']refresh/i);
    }
    for (const ua of [
      "Mozilla/5.0 (iPhone) Mobile Safari/604.1 [FBAN/MessengerForiOS;FBAV/500]",
      "FBAN/MessengerForiOS",
      "iPhone FB_IAB/FBIOS",
      "Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile/15E148",
    ]) {
      const html = await (await request(token, ua)).text();
      assert.ok(html.includes(`/l/${token}?open=1"`));
      const fallback = await request(token, ua, landing, "?open=1");
      if (/FBAN|FB_IAB/.test(ua)) {
        assert.equal(fallback.status, 302);
        assert.equal(
          fallback.headers.get("location"),
          "https://apps.apple.com/au/app/popout/id6761421626",
        );
      } else {
        assert.equal(fallback.status, 200);
        assert.equal(fallback.headers.get("location"), null);
        assert.match(await fallback.text(), /readonly value=.*popoutmarket/);
      }
      assert.match(html, /<footer>.*apps.apple.com/);
      assert.doesNotMatch(html, /popout-market:\/\/|intent:\/\/|apple-itunes-app|<script\b/);
      assert.ok(html.includes(`/l/${token}`));
    }
    const wechat = await (await request(token, "iPhone MicroMessenger")).text();
    assert.ok(wechat.includes("Safari or Chrome"));
    assert.ok(wechat.includes(`/l/${token}?open=1"`));
  }
  const safari = await (await request(community, "iPhone Version/18.0 Mobile Safari/605")).text();
  assert.ok(safari.includes("apple-itunes-app") && safari.includes(`/l/${community}`));
  const safariFallback = await request(
    community,
    "iPhone Version/18.0 Mobile Safari/605",
    landing,
    "?open=1",
  );
  assert.equal(
    safariFallback.headers.get("location"),
    "https://apps.apple.com/au/app/popout/id6761421626",
  );
  const desktop = await (await request(community, "Mozilla/5.0 Macintosh")).text();
  assert.ok(desktop.includes('href="/download">Get PopOut</a>'));
  assert.ok(
    !desktop.includes("Download on the App Store") && !desktop.includes("Get it on Google Play"),
  );
  for (const token of [share, rent]) {
    const signed = await request(token, "Twitterbot", photo);
    assert.equal(signed.status, 302);
    assert.ok(
      signed.headers
        .get("location")
        .includes("/sign/housing_upload_images/" + token + "/cover.jpg"),
    );
  }
  rows.get(share.slice(2)).availability = "taken";
  assert.match(await (await request(share)).text(), /Taken · 2 bedrooms/);
  // Both a tombstone and a visibility denial yield SQL NULL in the public reader.
  enabled = false;
  assert.match(
    await (await request(share)).text(),
    /property="og:title" content="Shared on PopOut"/,
  );
  assert.match(
    (await request(share, "Twitterbot", photo)).headers.get("location"),
    /\/opengraph-image$/,
  );
  enabled = true;
  rows.clear();
  for (const token of [share, rent]) {
    const html = await (await request(token)).text();
    assert.match(html, /property="og:title" content="Shared on PopOut"/);
    assert.ok(!html.includes("Carlton") && !html.includes("/cover.jpg"));
    const count = calls.length;
    assert.match(
      (await request(token, "Twitterbot", photo)).headers.get("location"),
      /\/opengraph-image$/,
    );
    assert.deepEqual(calls.slice(count), [
      "/rest/v1/rpc/housing_enabled",
      "/rest/v1/rpc/get_housing_detail_v13",
    ]);
  }
  const count = calls.length;
  assert.match(
    await (await request("h-invalid", "KakaoTalk iPhone")).text(),
    /property="og:title" content="Shared on PopOut"/,
  );
  assert.equal(calls.length, count);
  for (const [token, bucket, rpc] of [
    [item, "post_images", "get_share_preview"],
    [community, "community_post_images", "get_community_share_preview"],
  ]) {
    const response = await request(token, "KakaoTalk iPhone");
    const html = await response.text();
    assert.match(html, /property="og:title" content="Legacy title"/);
    assert.ok(html.includes(`/public/${bucket}/cover.webp`));
    // A marketplace listing has a page here to move on to; a community post keeps
    // the hand-off to the app.
    if (token === item) assert.equal(response.headers.get("refresh"), "0; url=/market/p/3624");
    else assert.ok(html.includes(`/l/${token}?open=1`));
    assert.deepEqual(calls.slice(-2), ["/rest/v1/rpc/resolve_share_link", "/rest/v1/rpc/" + rpc]);
  }
});

test("Rental detail localizes only public fields, preserving individual room availability", async (t) => {
  process.env.EXPO_PUBLIC_SUPABASE_URL = "https://storage.example";
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = "test-anon";
  const { getPublicHousingDetail } = load("../lib/supabase/public-housing.ts");
  const id = share.slice(2);
  const listing = {
    id,
    kind: "rooms",
    suburb_name: "Carlton",
    availability: "available",
    description: "Room",
    description_translations: { ko: "방" },
    building: { address: "PRIVATE_ADDRESS" },
    owner_id: "PRIVATE_OWNER",
    photos: [{ path: "PRIVATE_PATH", space_id: "A" }],
    lister: { id: "PRIVATE_ID", public_id: "public-id", nickname: "Host" },
    rooms: [
      { id: "A", rent_cents: 20000, taken: true, occupant_id: "PRIVATE_TENANT" },
      { id: "B", rent_cents: 35000, taken: false, custom_details: ["desk"] },
    ],
    custom_text_translations: { ko: { desk: "책상" } },
  };
  let row = listing,
    enabled = true,
    error = null;
  const calls = [];
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const request = new Request(input, init);
    const rpc = new URL(request.url).pathname.split("/").pop();
    if (rpc === "housing_enabled") return Response.json(enabled);
    const args = await request.json();
    assert.equal(args.p_id, id);
    calls.push([rpc, args.p_include_public_id]);
    if (error && rpc !== "get_housing_detail_v13")
      return Response.json({ code: error }, { status: 404 });
    return Response.json(row);
  });
  const read = () => getPublicHousingDetail(id, "ko");
  const result = await read();
  assert.equal(result.description, "방");
  assert.equal(result.originalDescription, "Room");
  assert.deepEqual(
    result.rooms.map((r) => r.taken),
    [true, false],
  );
  assert.deepEqual(result.rooms[1].customDetails, ["책상"]);
  assert.equal(result.lister.publicId, "public-id");
  assert.doesNotMatch(JSON.stringify(result), /PRIVATE_/);
  for (row of [null, { ...listing, id: rent.slice(2) }, { ...listing, availability: "taken" }]) {
    assert.equal(await read(), null);
  }
  assert.deepEqual(calls.splice(0), Array(4).fill(["get_housing_detail_v15", true]));
  row = listing;
  enabled = false;
  assert.equal(await read(), null);
  assert.equal(calls.length, 0);
  enabled = true;
  error = "42501";
  await assert.rejects(read, /Could not load housing listing/);
  assert.deepEqual(calls.splice(0), [["get_housing_detail_v15", true]]);
  error = "PGRST202";
  assert.equal((await read()).id, id);
  assert.deepEqual(calls, [
    ["get_housing_detail_v15", true],
    ["get_housing_detail_v15", undefined],
    ["get_housing_detail_v14", undefined],
    ["get_housing_detail_v13", undefined],
  ]);
});

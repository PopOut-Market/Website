import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

globalThis.React = React;
const root = fileURLToPath(new URL("../", import.meta.url));
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://yywerlbmbhckfvfoyfif.supabase.co";
const load = createJiti(import.meta.url, { alias: { "@": root }, jsx: true });
const { CaseVerdict } = load("../components/admin/trust-case-verdict.tsx");
const render = (extra = {}) =>
  renderToStaticMarkup(
    React.createElement(CaseVerdict, {
      drafts: new Map(),
      now: 0,
      detail: { state: "waiting", case_key: "fixture", tag: "no_show", ...extra },
    }),
  );
test("only lighter reasons in the same family, without predicting a score", () => {
  const html = render();
  assert.match(html, /No-show \(as reported\)/);
  assert.match(html, /Very late/);
  assert.match(html, /Cancelled at the last minute/);
  assert.doesNotMatch(html, /yellow card|Account action|Insults|Scam/i);
  assert.doesNotMatch(render({ tag: "insults" }), /threats|harassment/i);
});
test("account controls follow the verdict", () => {
  const judged = {
    state: "judged",
    tag: "threats_harassment",
    verdict_id: "fixture",
    evidence: "confirmed",
  };
  assert.doesNotMatch(render({ ...judged, evidence: "unconfirmed" }), /Send warning|Ban account/);
  assert.match(render({ ...judged, rule_action: { count: 1 } }), /Send warning/);
  assert.match(render({ ...judged, rule_action: { count: 2 } }), /Ban account/);
  assert.match(render({ ...judged, rule_action: { count: 2 } }), /Ban now/);
});
test("sale decisions explain all three outcomes", () => {
  const html = render({ tag: "trade_dispute", sale: { title: "Lamp" } });
  assert.match(html, /Confirmed \/ Unconfirmed/);
  assert.match(html, /Not true → sale stays/);
  assert.match(html, /Eligible buyers have 24 hours/);
  assert.doesNotMatch(html, /lose the 0.3/);
});

test("archived inspection is distinct from pre-release reports", () => {
  const html = render({ state: "archive", category: "share_inspection" });
  assert.match(html, /Rentals inspection/);
  assert.doesNotMatch(html, /Before 3.2.0/);
  assert.match(render({ state: "archive", category: "report" }), /Before 3.2.0/);
});

function loadTimeline() {
  // Node renders the real timeline and map container without a CSS loader.
  const require = createRequire(import.meta.url);
  const css = require.resolve("leaflet/dist/leaflet.css");
  require.cache[css] = { exports: {} };
  const { CaseTimeline } = load("../components/admin/trust-case-timeline.tsx");
  delete require.cache[css];
  return CaseTimeline;
}

test("conversation arrivals stay chronological with or without a meetup", () => {
  const CaseTimeline = loadTimeline();
  const at = (hour) => "2026-12-10T0" + hour + ":00:00Z";
  const check = {
    user_id: "buyer",
    checked_at: at(5),
    accuracy_m: 15,
    lat: 1,
    lng: 2,
    appointment_id: null,
  };
  const timeline = (extra) =>
    renderToStaticMarkup(
      React.createElement(CaseTimeline, {
        detail: {
          created_at: at(4),
          reasons: ["no_show"],
          reporter: { id: "seller", nickname: "Seller" },
          subject: { id: "buyer", nickname: "Buyer" },
          appointments: [],
          conversation_arrivals: [check],
          ...extra,
        },
      }),
    );
  const evidence = timeline({
    block_events: [
      { actor: "seller", at: at(6), blocked: false },
      { actor: "seller", at: at(2), blocked: true },
    ],
    no_show_record: {
      messages: [
        { actor: "buyer", at: at(1), type: "text", text: "Before" },
        { actor: "buyer", at: at(3), type: "text", text: "Here", sender_only: true },
      ],
    },
  });
  assert.match(
    evidence,
    /Before.*Seller.*blocked the other person.*Buyer.*Sender only · Not delivered.*Here.*reported.*checked in.*unblocked the other person/,
  );
  assert.equal(evidence.split("Sender only").length, 2);
  assert.match(evidence, /last message .*\(not delivered\)/);
  const alone = timeline({});
  assert.match(alone, /reported .*checked in · No linked meetup · ±15 m/);
  assert.doesNotMatch(alone, /from the spot|no recorded check-in/);
  const first = {
    id: "old",
    proposed_at: at(1),
    scheduled_at: at(3),
    status: "closed",
    closed_at: at(4),
    lat: 1,
    lng: 2,
    arrivals: [check],
    time_changes: [{ at: at(2), from: at(2), to: at(3) }],
  };
  const second = {
    ...first,
    id: "new",
    proposed_at: at(6),
    scheduled_at: at(7),
    status: "accepted",
    closed_at: null,
    time_changes: [],
  };
  const html = timeline({
    appointment_id: "old",
    appointments: [second, first],
    no_show_record: {
      appointment: first,
      arrivals: [],
      messages: [{ at: at(5), actor: "buyer", type: "text", text: "I am here" }],
    },
    conversation_arrivals: [
      { ...check, user_id: "seller", checked_at: at(3), appointment_id: "old" },
      check,
    ],
  });
  assert.match(
    html,
    /changed from .*checked in · Meetup 1 .*closed.*reported .*checked in · No linked meetup · ±15 m.*I am here.*proposed Meetup 2/,
  );
  assert.equal((html.match(/from the spot/g) ?? []).length, 1);
  assert.match(
    timeline({ appointments: [first], conversation_arrivals: undefined }),
    /checked in · Meetup 1/,
  );
});

for (const [canceller, name] of [
  ["b", "Buyer"],
  ["s", "Seller"],
]) {
  test(`${name} tapping cancel is separate from the seller report and the verdict`, () => {
    const { canCharge, reportedNoShowBond } = load("../components/admin/trust-case-bond.tsx");
    const time = Date.parse("2026-12-10T01:00:00Z");
    const at = (ms) => new Date(time + ms).toISOString();
    const appointment = {
      id: "meeting",
      proposed_at: at(-10800000),
      accepted_at: at(-9000000),
      scheduled_at: at(0),
      status: "cancelled",
      cancelled_at: at(-7199500),
      cancelled_by: canceller,
      arrivals: [],
    };
    const detail = {
      tag: "late_cancel",
      subject: { id: "b", nickname: "Buyer" },
      reporter: { id: "s", nickname: "Seller" },
      reasons: ["late_cancel"],
      appointment_id: "meeting",
      created_at: at(-7199000),
      appointments: [appointment],
      no_show_record: { consent: [{ buyer_id: "b" }], appointment, arrivals: [], messages: [] },
      bond: {
        state: "reported",
        scheduled_at: at(0),
        deadline: at(600000),
        capture_before: at(600000),
      },
    };
    const html = renderToStaticMarkup(React.createElement(loadTimeline(), { detail }));
    const text = html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
    assert.ok(text.includes(name + " cancelled Meetup 1 (reported)"));
    assert.ok(text.includes("Seller reported a "));
    assert.equal(canCharge({ ...detail, bond: { ...detail.bond, state: "held" } }, time), false);
    assert.equal(reportedNoShowBond(detail), detail.bond);
    assert.equal(canCharge(detail, time), true);
    assert.equal(canCharge({ ...detail, created_at: at(-7200000) }, time), false);
    assert.equal(canCharge(detail, time + 300000), false);
    assert.equal(canCharge({ ...detail, subject: { id: "s" } }, time), false);
  });
}

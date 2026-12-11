import assert from "node:assert/strict";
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
});

import assert from "node:assert/strict";
import test from "node:test";
import { guidanceErrors, missingGuidanceUrls } from "./public-help.mjs";

test("the home and introduction link to the next page in the same language", () => {
  assert.deepEqual(guidanceErrors("/ko", '<a href="/ko/why-popout">소개</a>'), []);
  const intro = "<h1>소개</h1>";
  const target = "/ko/help/no-show-bond";
  assert.deepEqual(
    guidanceErrors("/ko/why-popout", intro + '<a class="why-help" href="' + target + '">안내</a>'),
    [],
  );
  for (const other of [
    '<a href="/en/help/no-show-bond">Help</a>',
    '<link href="' + target + '">',
    '<a data-href="' + target + '">',
  ]) {
    assert.deepEqual(guidanceErrors("/ko/why-popout", intro + other), ["missing link " + target]);
  }
});

test("a blank help page with a successful HTTP response still fails", () => {
  const path = "/zh-tw/help/no-show-bond";
  assert.deepEqual(guidanceErrors(path, "<h1> </h1>"), ["missing heading"]);
  assert.deepEqual(guidanceErrors(path, "<h1><span>說明</span></h1>"), []);
  assert.deepEqual(guidanceErrors(path, "<h1><span></span></h1>"), ["missing heading"]);
});

test("sitemap entries must be on the expected host and use localized paths", () => {
  const host = "https://www.popoutmarket.com.au";
  const xml =
    "<loc>" +
    host +
    "/zh-cn/rules</loc><loc>" +
    host +
    "/zh-cn/why-popout</loc><loc>https://other.example/zh-cn/help/no-show-bond</loc>";
  assert.deepEqual(missingGuidanceUrls(xml, ["zh-cn"]), []);
  assert.deepEqual(missingGuidanceUrls(xml, ["zh-cn"], host), ["/zh-cn/help/no-show-bond"]);
});

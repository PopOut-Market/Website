#!/usr/bin/env node
/**
 * Verifies the two app-association files.
 *
 * A wrong or placeholder value here fails SILENTLY — iOS just opens the browser
 * instead of the app, with no error anywhere — which makes it the single most
 * common way Universal Links / App Links break. So check it deliberately.
 *
 *   npm run check:applinks          # file contents only (offline)
 *   npm run check:applinks -- --live  # also fetch both files on both hosts
 *
 * The live check asserts exactly what Apple and Google require: HTTP 200,
 * Content-Type application/json, and NO redirect — on www, the host the app
 * claims and shares links on. The apex is probed too but only reported, since
 * the app no longer claims it.
 */

import { readFileSync } from "node:fs";
import { checkApple, checkAndroid, checkDeployed } from "./app-links-contract.mjs";
import { join } from "node:path";

const ROOT = process.cwd();
const AASA_PATH = join(ROOT, "public/.well-known/apple-app-site-association");
const ASSETLINKS_PATH = join(ROOT, "public/.well-known/assetlinks.json");

/**
 * The host the app actually claims. The mobile app shares and claims
 * www.popoutmarket.com.au, which is also this site's canonical host, so this is
 * the only host that has to serve the files cleanly.
 */
const REQUIRED_HOST = "https://www.popoutmarket.com.au";
/**
 * Reported but not enforced. The app no longer claims the apex, so a 301 here is
 * expected and fine — apex links simply redirect to www and land on the /l route
 * like any other browser hit. Shown only so a future apex claim is not debugged
 * from scratch.
 */
const INFO_HOST = "https://popoutmarket.com.au";
const PATHS = ["/.well-known/apple-app-site-association", "/.well-known/assetlinks.json"];

let failed = false;

function fail(message) {
  failed = true;
  console.error(`  FAIL  ${message}`);
}

function pass(message) {
  console.log(`  ok    ${message}`);
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    fail(`${path}: not readable / not valid JSON — ${error.message}`);
    return null;
  }
}

const files = [readJson(AASA_PATH), readJson(ASSETLINKS_PATH)];
for (const [index, check] of [checkApple, checkAndroid].entries()) {
  try {
    check(files[index]);
    pass(PATHS[index]);
  } catch (error) {
    fail(error.message);
  }
}

if (process.argv.includes("--live")) {
  console.log(`live serving check (required host: ${REQUIRED_HOST})`);
  for (const path of PATHS) {
    const url = `${REQUIRED_HOST}${path}`;
    try {
      const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(10000) });
      const contentType = response.headers.get("content-type") ?? "(none)";
      if (response.status !== 200) {
        fail(
          `${url} -> ${response.status} ${response.headers.get("location") ?? ""} (must be 200 with no redirect; Apple/Google do not follow redirects)`,
        );
      } else if (contentType.split(";")[0].trim().toLowerCase() !== "application/json") {
        fail(`${url} -> 200 but Content-Type is "${contentType}", expected application/json`);
      } else {
        checkDeployed(files[PATHS.indexOf(path)], await response.json());
        pass(`${url} -> 200 ${contentType}`);
      }
    } catch (error) {
      fail(`${url} -> request failed: ${error.message}`);
    }
  }

  console.log(`apex (informational only — the app does not claim ${INFO_HOST})`);
  for (const path of PATHS) {
    const url = `${INFO_HOST}${path}`;
    try {
      const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(10000) });
      const location = response.headers.get("location");
      console.log(`  info  ${url} -> ${response.status}${location ? ` ${location}` : ""}`);
    } catch (error) {
      console.log(`  info  ${url} -> request failed: ${error.message}`);
    }
  }
}

if (failed) {
  console.error("\napp-links check FAILED");
  process.exit(1);
}
console.log("\napp-links check passed");

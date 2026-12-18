import assert from "node:assert/strict";
export function checkApple(file) {
  assert.deepEqual(
    file?.applinks?.details,
    [{ appID: "YK76NYXM3M.au.com.popoutmarket", paths: ["/l/*"] }],
    "Unexpected Apple team, bundle or paths",
  );
}
export function checkAndroid(file) {
  assert.ok(Array.isArray(file) && file.length, "Missing Android association");
  for (const entry of file) {
    assert.ok(
      Array.isArray(entry?.relation) &&
        entry.relation.includes("delegate_permission/common.handle_all_urls"),
      "Missing App Links relation",
    );
    assert.equal(entry.target?.namespace, "android_app");
    assert.equal(entry.target.package_name, "au.com.popoutmarket");
    const keys = entry.target.sha256_cert_fingerprints;
    assert.ok(
      Array.isArray(keys) &&
        keys.length &&
        keys.every(
          (key) => typeof key === "string" && /^(?:[A-F0-9]{2}:){31}[A-F0-9]{2}$/.test(key),
        ),
      "Missing or malformed signing fingerprint",
    );
  }
}
export function checkDeployed(expected, actual) {
  assert.deepEqual(actual, expected, "Published association differs from repository");
}

export const guidance = ["/why-popout", "/help/no-show-bond", "/rules"];

// Only count links a visitor can follow, not URLs in metadata or serialized component data.
export function guidanceErrors(path, html) {
  const [, locale] = path.split("/");
  const route = path.slice(locale.length + 1);
  const next = route === "" ? guidance[0] : route === guidance[0] ? guidance[1] : null;
  const errors = [];
  if (next) {
    const target = "/" + locale + next;
    const anchors = [...html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/gi)];
    if (!anchors.some(([, href]) => href === target)) errors.push("missing link " + target);
  }
  if (guidance.includes(route)) {
    const heading = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1];
    if (!heading?.replace(/<[^>]*>/g, "").trim()) errors.push("missing heading");
  }
  return errors;
}

export function missingGuidanceUrls(xml, languages, origin) {
  // Local Next processes may load a branch origin from .env files unavailable to this runner.
  const urls = new Set();
  for (const [, value] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(value);
    if (origin && url.origin !== origin) continue;
    if (["http:", "https:"].includes(url.protocol) && !url.search && !url.hash)
      urls.add(url.pathname);
  }
  return languages.flatMap((locale) =>
    guidance.map((route) => "/" + locale + route).filter((path) => !urls.has(path)),
  );
}

import { shareDevice } from "@/lib/share-link/user-agent";
import { stripLocalePrefix } from "@/lib/site-locale-routing";

/** Existing production host; unlike www, it is not associated with the iOS app. */
export const APP_HANDOFF_ORIGIN = "https://glittery-queijadas-6dd48c.netlify.app";

export function isIosFacebookBrowser(userAgent: string | null | undefined): boolean {
  const ua = userAgent ?? "";
  return (
    shareDevice(ua) === "ios" &&
    !/Instagram/i.test(ua) &&
    /FBAN|FBAV|FB_IAB|\bMessenger(?:Lite)?(?:ForiOS)?\b/i.test(ua)
  );
}

/** Load the same public detail page off the associated host BEFORE the app-link tap. */
export function facebookListingUrl(url: URL, userAgent: string | null): URL | null {
  if (url.hostname !== "www.popoutmarket.com.au" || !isIosFacebookBrowser(userAgent)) return null;
  const path = stripLocalePrefix(url.pathname);
  if (!/^\/(?:market\/p\/[^/]+|housing\/[^/]+)\/?$/.test(path)) return null;
  const target = new URL(url.pathname + url.search, APP_HANDOFF_ORIGIN);
  return target;
}

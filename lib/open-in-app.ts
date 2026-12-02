import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/site-config";

/**
 * Open a shared thing (`/l/<token>` form, e.g. `h-<uuid>` for housing) in the app
 * from a phone browser, or send the reader to their store when the app is not there.
 *
 * This page is on the same host as the app's universal link, so iOS would treat a
 * link to it as ordinary navigation; the app's own scheme is the hand-off that
 * works here. The scheme and package match lib/share-link/app-link.ts (kept
 * separate because that module pulls in server code) and the app's app.config.ts.
 */
const APP_SCHEME = "popout-market";
const ANDROID_PACKAGE = "au.com.popoutmarket";
/** How long the page waits for the app to take over before trying the store. */
const HANDOFF_MS = 1500;

export type PhonePlatform = "ios" | "android" | null;

/** iPhone, iPad (which reports itself as a Mac) or Android; null for a computer. */
export function phonePlatform(): PhonePlatform {
  const ua = navigator.userAgent;
  if (/iPhone|iPod|iPad/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1))
    return "ios";
  if (/Android/i.test(ua)) return "android";
  return null;
}

export function openInApp(token: string, platform: Exclude<PhonePlatform, null>) {
  if (platform === "android") {
    // Android's intent link opens the app, or Google Play when it is missing.
    const fallback = encodeURIComponent(GOOGLE_PLAY_URL);
    window.location.href = `intent://l/${token}#Intent;scheme=${APP_SCHEME};package=${ANDROID_PACKAGE};S.browser_fallback_url=${fallback};end`;
    return;
  }
  // iOS: if the app opens, this page goes to the background and the timer finds it
  // hidden; if it is still in front, there is no app, so go to the App Store.
  const timer = window.setTimeout(() => {
    if (document.visibilityState === "visible") window.location.href = APP_STORE_URL;
  }, HANDOFF_MS);
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.visibilityState === "hidden") window.clearTimeout(timer);
    },
    { once: true },
  );
  // The app's own scheme, not a page of this site, so the router has nothing to do here.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.href = `${APP_SCHEME}://l/${token}`;
}

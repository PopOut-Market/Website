import { isIosFacebookBrowser } from "@/lib/share-link/facebook-handoff";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/site-config";
import { androidIntentUrl, appSchemeUrl } from "@/lib/share-link/app-link";
import { classifyShareAudience, shareDevice } from "@/lib/share-link/user-agent";
import type { Locale } from "@/lib/site-i18n";

const HANDOFF_MS = 1500;
export type PhonePlatform = "ios" | "android" | null;

export function phonePlatform(): PhonePlatform {
  const ua = navigator.userAgent;
  if (
    shareDevice(ua) === "ios" ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  )
    return "ios";
  if (/Android/i.test(ua)) return "android";
  return null;
}

export function postWebUrl(token: string): string {
  return `https://www.popoutmarket.com.au/l/${encodeURIComponent(token)}`;
}

/** An explicit HTTPS app link; its web response retains install/recovery actions. */
export function appUniversalUrl(token: string, locale: Locale): string {
  return `${postWebUrl(token)}?open=1&lang=${locale}`;
}

/** The caller keeps recovery controls visible throughout; a timeout cannot detect installation. */
export function openInApp(
  token: string,
  platform: Exclude<PhonePlatform, null>,
  locale: Locale = "en",
) {
  const ua = navigator.userAgent;
  const inApp = classifyShareAudience(ua) === "in-app-browser";
  const recovery = `${postWebUrl(token)}?open=1&lang=${locale}`;
  const target =
    platform === "android"
      ? androidIntentUrl(token, inApp ? recovery : GOOGLE_PLAY_URL)
      : isIosFacebookBrowser(ua)
        ? appUniversalUrl(token, locale)
        : appSchemeUrl(token);
  let timer: number | undefined;
  const cleanup = () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", cleanup);
  };
  const onVisibility = () => {
    if (document.visibilityState === "hidden") cleanup();
  };
  if (!target) return cleanup;
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", cleanup);
  // Embedded browsers can reject even store URLs. Keep their recovery screen
  // instead of sending them into another automatic, unsupported navigation.
  if (platform === "ios" && !inApp)
    timer = window.setTimeout(() => {
      cleanup();
      if (document.visibilityState === "visible") {
        try {
          window.location.href = APP_STORE_URL;
        } catch {
          /* Recovery stays visible. */
        }
      }
    }, HANDOFF_MS);
  try {
    window.location.href = target;
  } catch {
    cleanup();
  }
  return cleanup;
}

/** A visible timeout means the hand-off may have failed, never that the app is absent. */
export function watchAppHandoff(onStillVisible: () => void, onLeave: () => void = () => {}) {
  const cleanup = () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", onPageHide);
  };
  const onPageHide = () => {
    cleanup();
    onLeave();
  };
  const onVisibility = () => {
    if (document.visibilityState === "hidden") onPageHide();
  };
  const timer = window.setTimeout(() => {
    // Keep observing: a slow successful launch must dismiss recovery as well.
    if (document.visibilityState === "visible") onStillVisible();
  }, HANDOFF_MS);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", onPageHide);
  return cleanup;
}

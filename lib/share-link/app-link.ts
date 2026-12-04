import { isValidShareToken } from "@/lib/share-link/token";
import { GOOGLE_PLAY_URL } from "@/lib/site-config";
import type { ShareLaunchPlatform } from "@/lib/share-link/user-agent";

/** Native hand-offs depend on the host browser; always retain a web recovery path. */

/** Matches `scheme` in the mobile app's `app.config.ts`. Changing it requires an app release. */
const APP_SCHEME = "popout-market";

/** Android applicationId. Pins the intent to our app so a rogue handler cannot claim it. */
const ANDROID_PACKAGE = "au.com.popoutmarket";

/** Only app-recognized tokens may enter the inline script or intent URL. */
function normalizeToken(token: string): string | null {
  const normalized = (token ?? "").toLowerCase();
  return isValidShareToken(normalized) ? normalized : null;
}

/** iOS custom-scheme target. The browser may refuse it even when installed. */
export function appSchemeUrl(token: string): string | null {
  const normalized = normalizeToken(token);
  return normalized ? `${APP_SCHEME}://l/${normalized}` : null;
}

/** Explicit user gesture only; embedded browsers may ignore intent syntax. */
export function androidIntentUrl(token: string, fallbackUrl = GOOGLE_PLAY_URL): string | null {
  const normalized = normalizeToken(token);
  if (!normalized) return null;

  const parts = [
    `scheme=${APP_SCHEME}`,
    `package=${ANDROID_PACKAGE}`,
    `S.browser_fallback_url=${encodeURIComponent(fallbackUrl)}`,
  ];

  return `intent://l/${normalized}#Intent;${parts.join(";")};end`;
}

export type ShareAppLaunch = {
  /** href of the visible "Open in the app" button — a user gesture, the reliable path. */
  buttonUrl: string;
};

/**
 * The URLs the in-app-browser page needs, or null when no app hand-off should be
 * offered at all — an unusable token, an unknown platform, or WeChat (see
 * `classifyShareLaunchPlatform`).
 */
export function shareAppLaunch(
  token: string,
  platform: ShareLaunchPlatform,
): ShareAppLaunch | null {
  if (platform === "none") return null;

  if (platform === "android") {
    const buttonUrl = androidIntentUrl(token);
    return buttonUrl ? { buttonUrl } : null;
  }

  const schemeUrl = appSchemeUrl(token);
  return schemeUrl ? { buttonUrl: schemeUrl } : null;
}

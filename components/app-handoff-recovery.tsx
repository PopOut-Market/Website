"use client";

import { useRef, useState } from "react";
import { isIosFacebookBrowser } from "@/lib/share-link/facebook-handoff";
import { androidIntentUrl, appSchemeUrl } from "@/lib/share-link/app-link";
import { HANDOFF_COPY } from "@/lib/app-handoff-copy";
import { appUniversalUrl, postWebUrl, type PhonePlatform } from "@/lib/open-in-app";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/site-config";
import type { Locale } from "@/lib/site-i18n";

export function AppHandoffRecovery({
  token,
  platform,
  locale,
}: {
  token: string | null;
  platform: Exclude<PhonePlatform, null>;
  locale: Locale;
}) {
  const copy = HANDOFF_COPY[locale];
  const link = token ? postWebUrl(token) : "https://www.popoutmarket.com.au/download";
  const appUrl = token
    ? platform === "android"
      ? androidIntentUrl(token, `${postWebUrl(token)}?open=1&lang=${locale}`)
      : isIosFacebookBrowser(typeof navigator === "undefined" ? "" : navigator.userAgent)
        ? appUniversalUrl(token, locale)
        : appSchemeUrl(token)
    : null;
  const field = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setStatus(copy.copied);
    } catch {
      field.current?.focus();
      field.current?.select();
      setStatus(copy.manual);
    }
  };
  return (
    <div className="app-handoff">
      <p>{copy.hint}</p>
      {appUrl && (
        <a className="app-handoff-action" href={appUrl}>
          {copy.open}
        </a>
      )}
      <a
        className="app-handoff-action"
        href={platform === "ios" ? APP_STORE_URL : GOOGLE_PLAY_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        {platform === "ios" ? "App Store" : "Google Play"}
      </a>
      <label>
        <span>{copy.link}</span>
        <input
          ref={field}
          readOnly
          value={link}
          onFocus={(event) => event.currentTarget.select()}
        />
      </label>
      <button type="button" className="app-handoff-action" onClick={copyLink}>
        {copy.copy}
      </button>
      <p role="status">{status}</p>
    </div>
  );
}

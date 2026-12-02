"use client";
import type { ReactNode } from "react";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/site-config";
import { useSiteShell } from "./site-chrome-context";

// iPhone and iPad go to the App Store, Android to Google Play. A computer gets both
// store codes to scan. The href stays the /download page for anything without script.
export function FreeDownloadLink({
  className,
  children,
  label,
}: {
  className: string;
  /** Defaults to "Free download" in the reader's language. */
  children?: ReactNode;
  /** Accessible name, for a link whose content is only an icon. */
  label?: string;
}) {
  const { locale, t, openStoreCodes } = useSiteShell();
  return (
    <a
      className={className}
      href={`/download?lang=${locale}`}
      aria-label={label}
      onClick={(event) => {
        const ua = navigator.userAgent;
        const ios =
          /iPhone|iPod|iPad/i.test(ua) ||
          (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
        if (ios) event.currentTarget.href = APP_STORE_URL;
        else if (/Android/i.test(ua)) event.currentTarget.href = GOOGLE_PLAY_URL;
        else {
          event.preventDefault();
          openStoreCodes("both");
        }
      }}
    >
      {children ?? t.home.download}
    </a>
  );
}

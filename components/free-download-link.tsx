"use client";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/site-config";
import { useSiteShell } from "./site-chrome-context";

export function FreeDownloadLink({ className }: { className: string }) {
  const { locale, t } = useSiteShell();
  return (
    <a
      className={className}
      href={`/download?lang=${locale}`}
      onClick={(event) => {
        const ua = navigator.userAgent;
        const ios =
          /iPhone|iPod|iPad/i.test(ua) ||
          (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
        if (ios) event.currentTarget.href = APP_STORE_URL;
        else if (/Android/i.test(ua)) event.currentTarget.href = GOOGLE_PLAY_URL;
      }}
    >
      {t.home.download}
    </a>
  );
}

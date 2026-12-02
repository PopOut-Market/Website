"use client";
import { showModalQuietly } from "@/lib/show-modal";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { downloadCopy } from "@/lib/download-copy";
import {
  APP_STORE_BADGE_SRC,
  APP_STORE_URL,
  GOOGLE_PLAY_BADGE_SRC,
  GOOGLE_PLAY_URL,
} from "@/lib/site-config";
import { useSiteShell } from "./site-chrome-context";
import "./store-qr-dialog.css";

export const STORES = [
  {
    id: "ios",
    mark: "/images/download/mark-apple.svg",
    href: APP_STORE_URL,
    badge: APP_STORE_BADGE_SRC + "#svgView(viewBox(0,0,119.664,40))",
    width: 120,
    qr: "/images/download/qr-app-store.svg",
  },
  {
    id: "android",
    mark: "/images/download/mark-google-play.svg",
    href: GOOGLE_PLAY_URL,
    badge: GOOGLE_PLAY_BADGE_SRC + "#svgView(viewBox(0,0,2999,890))",
    width: 135,
    qr: "/images/download/qr-google-play.svg",
  },
] as const;

export type StoreId = (typeof STORES)[number]["id"];
/** One store's code, or both when the button names no store ("Free download"). */
export type StoreCodes = StoreId | "both";

/** Phones and tablets install from their own store; iPadOS reports itself as a Mac. */
export function canInstallHere() {
  const ua = navigator.userAgent;
  return (
    /iPhone|iPod|iPad|Android/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

/** The store badge's own shape. With the #svgView fragment Chrome reports a 3:2 natural size. */
export const badgeStyle = (width: number) => ({ aspectRatio: `${width} / 40` });

export function StoreQrLabel({ store }: { store: (typeof STORES)[number] }) {
  return (
    <picture className="store-qr-label">
      <source media="(max-width: 600px)" srcSet={store.mark} width={24} height={24} />
      <Image
        src={store.badge}
        alt={store.id === "ios" ? "App Store" : "Google Play"}
        width={store.width}
        height={40}
        style={badgeStyle(store.width)}
        unoptimized
      />
    </picture>
  );
}

// A computer cannot install the app, so its download buttons open this sheet and the
// visitor scans the code with their phone. Shown once, from SiteChrome.
export function StoreQrDialog({
  codes,
  onClose,
}: {
  codes: StoreCodes | null;
  onClose: () => void;
}) {
  const { locale, t } = useSiteShell();
  const copy = downloadCopy[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = STORES.filter((store) => codes === "both" || store.id === codes);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (codes && !node.open) showModalQuietly(node);
    if (!codes && node.open) node.close();
  }, [codes]);

  return (
    <dialog
      tabIndex={-1}
      ref={dialog}
      className="store-qr"
      data-count={shown.length}
      aria-labelledby="store-qr-title"
      onClose={onClose}
      onClick={(event) => {
        // The card fills the dialog, so a click on the dialog itself is the backdrop.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="store-qr-card">
        <button
          type="button"
          className="store-qr-close"
          aria-label={t.marketAreaCloseAria}
          onClick={onClose}
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <h2 id="store-qr-title">{copy.scan}</h2>
        <p>{copy.scanHelp}</p>
        <div className="store-qr-codes">
          {shown.map((store) => (
            <figure key={store.id}>
              <Image
                className="store-qr-code"
                src={store.qr}
                alt={store.id === "ios" ? copy.iphone : copy.android}
                width={200}
                height={200}
                unoptimized
              />
              <figcaption>
                <StoreQrLabel store={store} />
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </dialog>
  );
}

"use client";

import Image from "next/image";
import { isIosFacebookBrowser } from "@/lib/share-link/facebook-handoff";
import { AppHandoffRecovery } from "@/components/app-handoff-recovery";
import { HANDOFF_COPY } from "@/lib/app-handoff-copy";
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useSiteShell } from "@/components/site-chrome-context";
import { STORES, StoreQrLabel } from "@/components/store-qr-dialog";
import {
  appUniversalUrl,
  openInApp,
  phonePlatform,
  watchAppHandoff,
  type PhonePlatform,
} from "@/lib/open-in-app";
import { showModalQuietly } from "@/lib/show-modal";
import type { Locale } from "@/lib/site-i18n";
import "./store-qr-dialog.css";

/**
 * The listing pages' main button (/market/p/<id>, /housing/<id>). On a phone it opens
 * this listing in the app, or the store when the app is not installed. A computer
 * cannot install the app, so it shows this listing's own QR code: scanned, it opens
 * the listing in the app, or takes a phone without it to the store (/l/<token>/qr).
 */

const SCAN_COPY: Record<Locale, { title: string; chatTitle: string; hint: string }> = {
  en: {
    title: "Scan to view on your phone",
    chatTitle: "Scan to chat on your phone",
    hint: "It opens in PopOut, or takes you to the app store if you don’t have it yet.",
  },
  "zh-Hans": {
    title: "用手机扫码查看",
    chatTitle: "扫码在手机上聊天",
    hint: "已安装 PopOut 会直接打开，没安装会带你去应用商店。",
  },
  "zh-Hant": {
    title: "用手機掃碼查看",
    chatTitle: "掃碼在手機上聊天",
    hint: "已安裝 PopOut 會直接開啟，沒安裝會帶你到應用程式商店。",
  },
  ko: {
    title: "휴대폰으로 스캔해서 보기",
    chatTitle: "휴대폰으로 스캔해서 채팅하기",
    hint: "PopOut이 있으면 바로 열리고, 없으면 앱 스토어로 이동해요.",
  },
  ja: {
    title: "スマホでスキャンして見る",
    chatTitle: "スマホでスキャンしてチャットする",
    hint: "PopOut があればそのまま開き、なければアプリストアに移動します。",
  },
  vi: {
    title: "Quét mã để xem trên điện thoại",
    chatTitle: "Quét mã để trò chuyện trên điện thoại",
    hint: "Mở ngay trong PopOut, hoặc đưa bạn tới kho ứng dụng nếu bạn chưa cài.",
  },
  fr: {
    title: "Scannez pour l’ouvrir sur votre téléphone",
    chatTitle: "Scannez pour discuter sur votre téléphone",
    hint: "L’annonce s’ouvre dans PopOut, ou vous mène à la boutique d’applications si vous ne l’avez pas encore.",
  },
  es: {
    title: "Escanea para verlo en tu móvil",
    chatTitle: "Escanea para chatear desde tu móvil",
    hint: "Se abre en PopOut o, si aún no la tienes, te lleva a la tienda de apps.",
  },
};

export function ListingAppButton({
  token,
  className,
  label,
  chat = false,
  children,
}: {
  /** The share token (`/l/<token>`): a listing's 24-hex token, or `h-<uuid>` for housing. */
  token: string | null;
  className: string;
  /** Accessible name, when the content is only an icon. */
  label?: string;
  /** The main "Start a chat" button: its QR dialog says chat instead of view. */
  chat?: boolean;
  children: ReactNode;
}) {
  const { locale, t, openStoreCodes } = useSiteShell();
  const copy = SCAN_COPY[locale];
  const title = chat ? copy.chatTitle : copy.title;
  const titleId = useId();
  const [facebook, setFacebook] = useState(false);
  useEffect(() => setFacebook(isIosFacebookBrowser(navigator.userAgent)), []);
  const [phone, setPhone] = useState<PhonePlatform>(null);
  const cancelHandoff = useRef<(() => void) | null>(null);
  useEffect(() => () => cancelHandoff.current?.(), []);
  const close = () => {
    cancelHandoff.current?.();
    setOpen(false);
  };
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) showModalQuietly(node);
    if (!open && node.open) node.close();
  }, [open]);

  const onClick = (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    const phone = phonePlatform();
    cancelHandoff.current?.();
    setPhone(phone);
    if (facebook) {
      // Preserve the real anchor tap: WKWebView accepts this HTTPS app link.
      cancelHandoff.current = watchAppHandoff(
        () => setOpen(true),
        () => setOpen(false),
      );
      return;
    }
    event.preventDefault();
    if (phone) {
      const cancelRecovery = watchAppHandoff(
        () => setOpen(true),
        () => setOpen(false),
      );
      const cancelLaunch = token ? openInApp(token, phone, locale) : undefined;
      cancelHandoff.current = () => {
        cancelRecovery();
        cancelLaunch?.();
      };
      if (!token) window.location.href = phone === "ios" ? STORES[0].href : STORES[1].href;
    } else if (token) setOpen(true);
    else openStoreCodes("both");
  };

  return (
    <>
      {facebook ? (
        <a
          href={token ? appUniversalUrl(token, locale) : STORES[0].href}
          target={token ? undefined : "_blank"}
          rel={token ? undefined : "noopener noreferrer"}
          className={className}
          aria-label={label}
          onClick={onClick}
        >
          {children}
        </a>
      ) : (
        <button type="button" className={className} aria-label={label} onClick={onClick}>
          {children}
        </button>
      )}
      {(token || phone) && (
        <dialog
          tabIndex={-1}
          ref={dialog}
          className="store-qr"
          // One code (the listing's), or both store codes side by side when it fails.
          data-count={!phone && qrFailed ? 2 : 1}
          aria-labelledby={titleId}
          onClose={close}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="store-qr-card">
            <button
              type="button"
              className="store-qr-close"
              aria-label={t.marketAreaCloseAria}
              onClick={close}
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
            <h2 id={titleId}>{phone ? HANDOFF_COPY[locale].title : title}</h2>
            {phone ? (
              <AppHandoffRecovery token={token} platform={phone} locale={locale} />
            ) : (
              <>
                <p>{copy.hint}</p>
                <div className="store-qr-codes">
                  {qrFailed ? (
                    STORES.map((store) => (
                      <figure key={store.id}>
                        <Image
                          className="store-qr-code"
                          src={store.qr}
                          alt=""
                          width={200}
                          height={200}
                          unoptimized
                        />
                        <figcaption>
                          <StoreQrLabel store={store} />
                        </figcaption>
                      </figure>
                    ))
                  ) : (
                    <figure>
                      {open && (
                        // A route-generated SVG; nothing for the image optimizer to do.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          className="store-qr-code"
                          src={`/l/${token}/qr`}
                          alt={title}
                          width={200}
                          height={200}
                          onError={() => setQrFailed(true)}
                        />
                      )}
                      <figcaption
                        className="listing-qr-stores"
                        style={{
                          display: "flex",
                          flexFlow: "row nowrap",
                          justifyContent: "center",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        {STORES.map((store) => (
                          <StoreQrLabel key={store.id} store={store} />
                        ))}
                      </figcaption>
                    </figure>
                  )}
                </div>
              </>
            )}
          </div>
        </dialog>
      )}
    </>
  );
}

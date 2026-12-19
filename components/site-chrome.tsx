"use client";

import { showModalQuietly } from "@/lib/show-modal";
import { FreeDownloadLink } from "./free-download-link";
import { PopoutWordmark } from "./popout-wordmark";
import { SiteHeaderNav } from "./site-header-nav";
import { StoreQrDialog, canInstallHere, type StoreCodes } from "./store-qr-dialog";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SiteShellProvider } from "@/components/site-chrome-context";
import {
  APP_STORE_BADGE_SRC,
  APP_STORE_URL,
  FOOTER_CONTACT_EMAIL,
  FOOTER_SOCIAL_IMG_LINKEDIN,
  FOOTER_SOCIAL_IMG_REDNOTE,
  GOOGLE_PLAY_BADGE_SRC,
  GOOGLE_PLAY_URL,
  INNER_MAX,
  LOGO_MARK_SRC,
  SHELL_X,
  SITE_MAIN_SLOT_CLASS,
  footerSocialUrlLinkedIn,
  footerSocialUrlRednote,
} from "@/lib/site-config";
import { COPY, LANGUAGE_LIBRARY, type Locale } from "@/lib/site-i18n";
import { LOCALE_FONT_CLASS, fontLatinRounded } from "@/lib/site-fonts";
import { localeFromPathname, stripLocalePrefix, toLocalePath } from "@/lib/site-locale-routing";
import { localizedTitle } from "@/lib/site-seo-copy";
import { DOWNLOAD_PATH } from "@/lib/download-metadata";
import { EXPLORE_LINK_LABEL, FOOTER_HEADINGS } from "@/lib/site-directory";

function FooterSocialLink({
  href,
  ariaLabel,
  children,
}: {
  href: string | null;
  ariaLabel: string;
  children: ReactNode;
}) {
  const shell =
    "inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white p-2 shadow-card transition-colors sm:h-11 sm:w-11";
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        className={`${shell} hover:border-brand-500`}
      >
        {children}
      </a>
    );
  }
  return (
    <span className={`${shell} border-dashed border-black/10`} aria-label={ariaLabel} role="group">
      {children}
    </span>
  );
}

const FOOTER_ACN_EN = "ACN 696 464 945";
const FOOTER_ABN_EN = "ABN 76 696 464 945";

// Switching locale remounts the localized layout, including the globe button.
let globeFocusDestination: string | null = null;

function rememberGlobeFocus(destination: string) {
  globeFocusDestination = destination;
}

function restoreGlobeFocus(pathname: string, globe: HTMLButtonElement | null) {
  if (globeFocusDestination === pathname) globe?.focus({ preventScroll: true });
  globeFocusDestination = null;
}

export function SiteChrome({
  children,
  initialLocale = "en",
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const pathname = usePathname();
  const pagePath = stripLocalePrefix(pathname);
  const isHomepage = pagePath === "/";
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [languageModalOpen, setLanguageModalOpen] = useState(false);
  const [storeCodes, setStoreCodes] = useState<StoreCodes | null>(null);
  const languageButtonRef = useRef<HTMLButtonElement | null>(null);
  const languageDialogRef = useRef<HTMLDialogElement | null>(null);
  const t = COPY[locale];
  const localeFontClass = LOCALE_FONT_CLASS[locale] ?? fontLatinRounded.className;

  function withLocale(href: string): string {
    if (href.startsWith("mailto:") || href.startsWith("http")) return href;
    return toLocalePath(href, locale);
  }

  function switchLocale(nextLocale: Locale) {
    setLocale(nextLocale);
    setLanguageModalOpen(false);
    const currentPath = typeof window !== "undefined" ? window.location.pathname : pathname;
    const nextPath = toLocalePath(currentPath, nextLocale);
    const search = typeof window !== "undefined" ? window.location.search : "";
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (nextPath !== currentPath) rememberGlobeFocus(nextPath);
    router.push(`${nextPath}${search}${hash}`);
  }

  // A native modal dialog: centred, above the sticky header, with Escape and focus
  // return built in. It used to be a sheet pinned to the bottom of the screen on a
  // phone, where Safari's bottom bar covered its last rows.
  useEffect(() => {
    const dialog = languageDialogRef.current;
    if (!dialog) return;
    if (languageModalOpen && !dialog.open) showModalQuietly(dialog);
    if (!languageModalOpen && dialog.open) dialog.close();
  }, [languageModalOpen]);

  useEffect(() => {
    const pathLocale =
      localeFromPathname(typeof window !== "undefined" ? window.location.pathname : pathname) ??
      initialLocale;
    setLocale(pathLocale);
    restoreGlobeFocus(pathname, languageButtonRef.current);
  }, [pathname, initialLocale]);

  // Keep the browser tab title in sync when the language is switched client-side.
  // A soft navigation does not re-run server generateMetadata, so document.title
  // would otherwise lag until a full reload. SEO is unaffected — crawlers always
  // fetch a fresh server-rendered title; this is a UX nicety only. Untranslated
  // pages return null here and keep their own server title.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const title = localizedTitle(stripLocalePrefix(window.location.pathname), locale);
    if (title) document.title = title;
  }, [locale, pathname]);

  // The footer's three columns (lib/site-directory.ts). Every landing page the footer
  // used to list is on /explore, which the third column links to.
  const footerHeadings = FOOTER_HEADINGS[locale];
  const footerColumns = [
    {
      heading: footerHeadings.product,
      links: [
        { href: withLocale("/market"), label: t.home.secondhand },
        { href: withLocale("/housing"), label: t.home.rentalsLabel },
        { href: DOWNLOAD_PATH, label: t.heroGetAppCta },
      ],
    },
    {
      heading: footerHeadings.company,
      links: [
        { href: withLocale("/about"), label: t.footerNavAbout },
        { href: withLocale("/faq"), label: "FAQ" },
        { href: withLocale("/contact"), label: t.footerNavContact },
      ],
    },
    {
      heading: footerHeadings.explore,
      links: [{ href: withLocale("/explore"), label: EXPLORE_LINK_LABEL[locale] }],
    },
  ];
  const legalLinks: [string, string][] = [
    ["/terms", t.footerNavTerms],
    ["/privacy", t.footerNavPrivacy],
    ["/child-safety", t.footerNavChildSafety],
  ];

  return (
    <SiteShellProvider
      value={{
        locale,
        t,
        openLanguageModal: () => setLanguageModalOpen(true),
        openStoreCodes: setStoreCodes,
        localizePath: withLocale,
      }}
    >
      <main
        data-site-page={pagePath === "/privacy" ? undefined : "public"}
        className={`flex min-h-screen flex-col bg-white ${localeFontClass}`}
      >
        <header className="pop-header">
          <div className="pop-header-inner">
            <Link className="pop-brand" href={withLocale("/")} aria-label={t.homeAria}>
              <PopoutWordmark />
            </Link>
            <SiteHeaderNav path={pagePath} />
            <div className="pop-header-actions">
              <button
                className="pop-language"
                ref={languageButtonRef}
                type="button"
                aria-label={t.topLanguage}
                title={t.topLanguage}
                aria-haspopup="dialog"
                aria-expanded={languageModalOpen}
                onClick={() => setLanguageModalOpen((open) => !open)}
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <circle cx="12" cy="12" r="8.5" />
                  <path d="M3.5 12h17" />
                  <path d="M12 3.5c2.5 2.2 4 5.3 4 8.5s-1.5 6.3-4 8.5" />
                  <path d="M12 3.5c-2.5 2.2-4 5.3-4 8.5s1.5 6.3 4 8.5" />
                </svg>
              </button>
              <FreeDownloadLink className="pop-download medium" />
            </div>
          </div>
        </header>

        <div className={`${SITE_MAIN_SLOT_CLASS}${pagePath === "/faq" ? " pop-faq-entry" : ""}`}>
          {children}
        </div>

        <dialog
          tabIndex={-1}
          ref={languageDialogRef}
          aria-labelledby="language-dialog-title"
          onClose={() => {
            setLanguageModalOpen(false);
            languageButtonRef.current?.focus({ preventScroll: true });
          }}
          onKeyDown={(event) => {
            if (event.key !== "Tab") return;
            const dialog = event.currentTarget;
            const options = dialog.querySelectorAll("button");
            const first = options[0];
            const last = options[options.length - 1];
            if (event.shiftKey && (event.target === dialog || event.target === first)) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && event.target === last) {
              event.preventDefault();
              first.focus();
            }
          }}
          onClick={(event) => {
            // The panel fills the dialog, so a click on the dialog itself is the backdrop.
            if (event.target === event.currentTarget) setLanguageModalOpen(false);
          }}
          className="m-auto w-[min(576px,calc(100vw-32px))] max-w-none max-h-[min(84vh,calc(100dvh-32px))] overflow-hidden rounded-3xl bg-white p-0 shadow-card backdrop:bg-black/40"
        >
          <div className="flex max-h-[min(84vh,calc(100dvh-32px))] w-full flex-col overflow-hidden">
            <h2
              id="language-dialog-title"
              className="shrink-0 px-4 pt-4 text-lg font-semibold text-pop-ink sm:px-6 sm:pt-6 sm:text-xl"
            >
              {t.languageModalTitle}
            </h2>

            <div className="overflow-y-auto px-4 pt-3 pb-4 sm:px-6 sm:pb-6">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {LANGUAGE_LIBRARY.map((item) => {
                  const selected = item.code === locale;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        switchLocale(item.code);
                      }}
                      className={`group rounded-2xl border px-4 py-3 text-left transition-colors ${
                        selected
                          ? "border-pop-selected bg-pop-selected text-white"
                          : "border-black/10 bg-surface-base text-pop-ink hover:border-brand-500"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <span className="text-base font-semibold">{item.display}</span>
                        <span className="align-super text-[10px] font-semibold tracking-wide text-black/40 group-aria-pressed:text-white">
                          {item.short}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-black/55 group-aria-pressed:text-white">
                        {item.native}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </dialog>

        <footer
          id="download"
          className={`${pagePath === "/privacy" ? SHELL_X : ""} border-t border-black/5 bg-surface-base py-8`}
        >
          <div className={pagePath === "/privacy" ? INNER_MAX : "site-container"}>
            {!isHomepage && (
              <div className="py-4 sm:py-6">
                <div className="flex w-full flex-col items-center gap-3 min-[760px]:flex-row min-[760px]:items-center min-[760px]:justify-between min-[760px]:gap-5">
                  <div className="flex min-w-0 flex-col items-center gap-3 text-center min-[760px]:flex-1 min-[760px]:flex-row min-[760px]:gap-4 min-[760px]:text-left">
                    <Image
                      src={LOGO_MARK_SRC}
                      alt=""
                      width={112}
                      height={112}
                      className="h-12 w-12 shrink-0 rounded-2xl border border-black/10 bg-white object-cover shadow-card sm:h-14 sm:w-14"
                    />
                    <div className="min-w-0">
                      <p className="text-balance text-sm font-semibold leading-snug text-gray-800 sm:text-base">
                        {t.downloadLine}
                      </p>
                      <p className="mt-1 text-xs leading-snug text-gray-600 sm:text-sm">
                        {[t.home.heroStart, t.home.heroMiddle, t.home.heroAccent].join(
                          locale.startsWith("zh") || locale === "ja" ? "" : " ",
                        )}
                      </p>
                      {/* No star rating here. It showed the Apple 5.0 (from 18 ratings) site-wide
                        while Google Play sits at 4.6 — selective disclosure over a combined base
                        of 28. The honest version, naming both figures with an as-of date, lives
                        in prose on /about. Do not reinstate it, and never promote it into an
                        aggregateRating: first-party rating markup on your own product is a
                        known manual-action trigger. */}
                    </div>
                  </div>

                  <div className="flex w-full shrink-0 flex-row flex-wrap items-center justify-center gap-1 self-stretch leading-none min-[760px]:w-auto min-[760px]:flex-nowrap min-[760px]:justify-end min-[760px]:gap-3 min-[760px]:self-auto">
                    <Link
                      href={APP_STORE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => {
                        if (canInstallHere()) return;
                        event.preventDefault();
                        setStoreCodes("ios");
                      }}
                      className="flex w-fit justify-center leading-none min-[760px]:justify-end"
                    >
                      <Image
                        src={APP_STORE_BADGE_SRC}
                        alt={t.appStoreAlt}
                        width={300}
                        height={100}
                        className="-my-4 block h-[108px] w-auto object-contain sm:h-[126px] min-[760px]:my-0"
                      />
                    </Link>
                    <Link
                      href={GOOGLE_PLAY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => {
                        if (canInstallHere()) return;
                        event.preventDefault();
                        setStoreCodes("android");
                      }}
                      className="flex w-fit justify-center leading-none min-[760px]:justify-end"
                    >
                      <Image
                        src={GOOGLE_PLAY_BADGE_SRC}
                        alt={t.googlePlayAlt}
                        width={320}
                        height={100}
                        className="-my-4 block h-[108px] w-auto object-contain sm:h-[126px] min-[760px]:my-0"
                      />
                    </Link>
                  </div>
                </div>
              </div>
            )}
            <div className={isHomepage ? undefined : "border-t border-black/5 pt-6 sm:pt-8"}>
              {/* Three short columns, then one row of small print. The landing pages this
                  footer used to list one by one (31 pills: hubs and guides, categories,
                  regions, suburbs) are all on /explore, linked from the third column.
                  Nothing was deleted; see lib/site-directory.ts. */}
              <nav
                aria-label={footerHeadings.nav}
                className="grid grid-cols-3 gap-x-4 gap-y-6 sm:gap-x-8"
              >
                {footerColumns.map((column) => (
                  <div key={column.heading} className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 sm:text-base">
                      {column.heading}
                    </p>
                    <ul className="mt-3 space-y-2">
                      {column.links.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            className="text-sm leading-snug text-black/70 decoration-black/10 underline-offset-2 hover:text-brand-700 hover:underline hover:decoration-brand-500 sm:text-base"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>

              <div className="mt-8 flex flex-col items-center gap-4 border-t border-black/5 pt-6 min-[760px]:flex-row min-[760px]:items-center min-[760px]:justify-between">
                <div className="flex items-center gap-3">
                  <FooterSocialLink
                    href={footerSocialUrlRednote()}
                    ariaLabel={t.footerSocialRednoteAria}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                      <Image
                        src={FOOTER_SOCIAL_IMG_REDNOTE}
                        alt=""
                        width={32}
                        height={32}
                        className="h-full w-auto max-w-full object-contain"
                      />
                    </div>
                  </FooterSocialLink>
                  {/* Instagram is deliberately absent. The link pointed at
                      https://www.instagram.com/?hl=en — Instagram's generic homepage — on every
                      page in eight languages, labelled "PopOut Market on Instagram". A dead social
                      link is a weak entity signal and it must never enter Organization.sameAs.
                      Restore it only once @popoutmarket has content and confirmed ownership; set
                      NEXT_PUBLIC_FOOTER_SOCIAL_INSTAGRAM_URL and re-add this block. */}
                  <FooterSocialLink
                    href={footerSocialUrlLinkedIn()}
                    ariaLabel={t.footerSocialLinkedInAria}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                      <Image
                        src={FOOTER_SOCIAL_IMG_LINKEDIN}
                        alt=""
                        width={32}
                        height={32}
                        className="h-full w-auto max-w-full object-contain"
                      />
                    </div>
                  </FooterSocialLink>
                </div>

                <div className="space-y-1 text-center text-xs leading-relaxed text-gray-600 sm:text-sm min-[760px]:text-right">
                  <p>{t.footerCopyright}</p>
                  <p>
                    {FOOTER_ACN_EN} · {FOOTER_ABN_EN}
                  </p>
                  <p>
                    <a
                      href={`mailto:${FOOTER_CONTACT_EMAIL}`}
                      className="font-medium text-black/70 decoration-black/10 underline-offset-2 hover:text-brand-700 hover:underline hover:decoration-brand-500"
                    >
                      {FOOTER_CONTACT_EMAIL}
                    </a>
                  </p>
                  <nav
                    aria-label={t.footerLegalNavAria}
                    className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 min-[760px]:justify-end"
                  >
                    {legalLinks.map(([path, label], i) => (
                      <span key={path} className="inline-flex items-center gap-x-2">
                        {i > 0 && (
                          <span className="select-none text-black/15" aria-hidden>
                            ·
                          </span>
                        )}
                        <Link
                          href={withLocale(path)}
                          className="font-medium text-black/70 decoration-black/10 underline-offset-2 hover:text-brand-700 hover:underline hover:decoration-brand-500"
                        >
                          {label}
                        </Link>
                      </span>
                    ))}
                  </nav>
                </div>
              </div>
            </div>
          </div>
        </footer>
        <StoreQrDialog codes={storeCodes} onClose={() => setStoreCodes(null)} />
      </main>
    </SiteShellProvider>
  );
}

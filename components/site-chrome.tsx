"use client";

import { showModalQuietly } from "@/lib/show-modal";
import { FreeDownloadLink } from "./free-download-link";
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
import { MELBOURNE_REGIONS } from "@/lib/melbourne-regions";
import { isGuideLocale } from "@/lib/grocery-guide-copy";
import { MARKET_SUBURBS } from "@/lib/site-suburbs";
import { suburbSeoPath } from "@/lib/suburb-seo-pages";
import { suburbDisplayName } from "@/lib/suburb-display";
import { MARKET_CATEGORIES } from "@/lib/market-categories";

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

function suburbHubLabel(locale: Locale): string {
  switch (locale) {
    case "zh-Hans":
      return "了解更多墨尔本区域";
    case "zh-Hant":
      return "了解更多墨爾本區域";
    case "ko":
      return "멜버른 지역 더 알아보기";
    case "ja":
      return "メルボルンのエリアを詳しく見る";
    case "vi":
      return "Tìm hiểu thêm về các khu vực Melbourne";
    case "fr":
      return "En savoir plus sur les quartiers de Melbourne";
    case "es":
      return "Conoce más zonas de Melbourne";
    default:
      return "Learn More Melbourne Suburbs";
  }
}

function comparisonHubLabel(locale: Locale): string {
  switch (locale) {
    case "zh-Hans":
      return "对比其他二手平台";
    case "zh-Hant":
      return "比較其他二手平台";
    case "ko":
      return "다른 중고 마켓과 비교";
    case "ja":
      return "他の中古マーケットと比較";
    case "vi":
      return "So sánh với chợ đồ cũ khác";
    case "fr":
      return "Comparer avec d'autres marchés d'occasion";
    case "es":
      return "Comparar con otros mercados de segunda mano";
    default:
      return "Comparison with other second-hand markets";
  }
}

function graduationGuideLabel(locale: Locale): string {
  switch (locale) {
    case "zh-Hans":
      return "毕业季卖闲置指南";
    case "zh-Hant":
      return "畢業季賣閒置指南";
    case "ko":
      return "졸업 시즌 중고 판매 가이드";
    case "ja":
      return "卒業シーズン売却ガイド";
    case "vi":
      return "Hướng dẫn bán đồ mùa tốt nghiệp";
    case "fr":
      return "Guide vente de fin d'études";
    case "es":
      return "Guía de venta en graduación";
    default:
      return "Graduation move-out selling guide";
  }
}

function footerFaqLabel(locale: Locale): string {
  switch (locale) {
    case "zh-Hans":
    case "zh-Hant":
      return "FAQ";
    default:
      return "FAQ";
  }
}

function regionsLabel(locale: Locale): string {
  switch (locale) {
    case "zh-Hans":
      return "墨尔本各区二手";
    case "zh-Hant":
      return "墨爾本各區二手";
    case "ko":
      return "멜버른 지역별 중고거래";
    case "ja":
      return "メルボルンのエリア別中古";
    case "vi":
      return "Đồ cũ theo khu vực Melbourne";
    case "fr":
      return "Quartiers de Melbourne";
    case "es":
      return "Zonas de Melbourne";
    default:
      return "Melbourne regions";
  }
}

const suburbsLabel: Record<Locale, string> = {
  en: "Melbourne suburbs",
  ko: "멜버른 동네별 중고거래",
  "zh-Hans": "墨尔本各街区二手",
  "zh-Hant": "墨爾本各街區二手",
  ja: "メルボルンの街別中古",
  vi: "Đồ cũ theo vùng ngoại ô Melbourne",
  fr: "Banlieues de Melbourne",
  es: "Barrios de Melbourne",
};

function categoriesLabel(locale: Locale): string {
  switch (locale) {
    case "zh-Hans":
      return "按分类逛二手";
    case "zh-Hant":
      return "依分類逛二手";
    case "ko":
      return "카테고리별 중고";
    case "ja":
      return "カテゴリー別の中古";
    case "vi":
      return "Đồ cũ theo danh mục";
    case "fr":
      return "Occasion par catégorie";
    case "es":
      return "Segunda mano por categoría";
    default:
      return "Second-hand by category";
  }
}

const FOOTER_ACN_EN = "ACN 696 464 945";
const FOOTER_ABN_EN = "ABN 76 696 464 945";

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
      <main className={`flex min-h-screen flex-col bg-white ${localeFontClass}`}>
        <header className="pop-header">
          <div className="pop-header-inner">
            <Link className="pop-brand" href={withLocale("/")} aria-label={t.homeAria}>
              <Image src={LOGO_MARK_SRC} alt="" width={36} height={36} />
              PopOut
            </Link>
            <nav>
              <Link href={withLocale("/") + "#second-hand"}>{t.home.secondhand}</Link>
              <Link href={withLocale("/") + "#room-share"}>{t.home.roomNav}</Link>
              <Link href={withLocale("/") + "#trust-meter"}>
                {t.home.trustLabel.replace("\n", " ")}
              </Link>
              <Link href={withLocale("/faq")}>FAQ</Link>
            </nav>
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

        <div className={SITE_MAIN_SLOT_CLASS}>{children}</div>

        <dialog
          tabIndex={-1}
          ref={languageDialogRef}
          aria-labelledby="language-dialog-title"
          onClose={() => setLanguageModalOpen(false)}
          onClick={(event) => {
            // The panel fills the dialog, so a click on the dialog itself is the backdrop.
            if (event.target === event.currentTarget) setLanguageModalOpen(false);
          }}
          className="m-auto w-[min(576px,calc(100vw-32px))] max-w-none max-h-[min(84vh,calc(100dvh-32px))] overflow-hidden rounded-3xl bg-white p-0 shadow-card backdrop:bg-black/40"
        >
          <div className="flex max-h-[min(84vh,calc(100dvh-32px))] w-full flex-col overflow-hidden">
            <div className="flex items-start justify-between gap-4 border-b border-black/5 p-4 sm:p-6">
              <div>
                <h2
                  id="language-dialog-title"
                  className="text-lg font-semibold text-black sm:text-xl"
                >
                  {t.languageModalTitle}
                </h2>
                <p className="mt-1 text-xs text-black/55 sm:text-sm">{t.languageModalHint}</p>
              </div>
              <button
                type="button"
                onClick={() => setLanguageModalOpen(false)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/10 bg-surface-base text-black/55 transition-colors hover:border-brand-500 hover:text-black"
                aria-label={t.languageModalCloseAria}
              >
                ×
              </button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-6">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {LANGUAGE_LIBRARY.map((item) => {
                  const selected = item.code === locale;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        switchLocale(item.code);
                      }}
                      className={`group rounded-2xl border px-4 py-3 text-left transition-colors ${
                        selected
                          ? "border-brand-500 bg-brand-tint"
                          : "border-black/10 bg-surface-base hover:border-brand-500"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <span className="text-base font-semibold text-black">{item.display}</span>
                        <span className="align-super text-[10px] font-semibold tracking-wide text-black/40">
                          {item.short}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-black/55">{item.native}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </dialog>

        <footer id="download" className={`${SHELL_X} border-t border-black/5 bg-surface-base py-8`}>
          <div className={INNER_MAX}>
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
              <div className="flex flex-wrap items-center justify-center gap-4 min-[760px]:justify-start">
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

              <div className="mt-6 space-y-1 text-center text-xs leading-relaxed text-gray-600 sm:text-sm min-[760px]:text-left">
                <p>{t.footerCopyright}</p>
                <p>{FOOTER_ACN_EN}</p>
                <p>{FOOTER_ABN_EN}</p>
                <p>
                  <a
                    href={`mailto:${FOOTER_CONTACT_EMAIL}`}
                    className="font-medium text-black/70 underline decoration-black/10 underline-offset-2 hover:text-brand-700 hover:decoration-brand-500"
                  >
                    {FOOTER_CONTACT_EMAIL}
                  </a>
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                {[
                  ["/melbourne-suburbs", suburbHubLabel(locale)],
                  ["/comparison", comparisonHubLabel(locale)],
                  ["/melbourne-graduation-move-out-guide-2026", graduationGuideLabel(locale)],
                  ...(isGuideLocale(locale)
                    ? [["/melbourne-cbd-asian-grocery-guide", t.homeShopsCta]]
                    : []),
                ].map(([path, label]) => (
                  <Link
                    key={path}
                    href={withLocale(path)}
                    className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-black transition-colors hover:border-brand-500"
                  >
                    {label}
                    <svg
                      className="h-4 w-4 text-black/40"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden
                    >
                      <path
                        fillRule="evenodd"
                        d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.24 4.24a.75.75 0 0 1 0 1.06l-4.24 4.24a.75.75 0 0 1-1.08 0Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </Link>
                ))}
              </div>

              <div className="mt-5">
                <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-gray-600 min-[760px]:text-left">
                  {categoriesLabel(locale)}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 min-[760px]:justify-start">
                  {MARKET_CATEGORIES.map((category) => (
                    <Link
                      key={category.path}
                      href={withLocale(category.path)}
                      className="inline-flex items-center rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-black/70 transition-colors hover:border-brand-500 hover:text-brand-700"
                    >
                      {category.name[locale]}
                    </Link>
                  ))}
                </div>
              </div>

              {[
                {
                  heading: regionsLabel(locale),
                  links: MELBOURNE_REGIONS.map((region) => ({
                    path: `/melbourne-suburbs/${region.slug}`,
                    label: region.names[locale],
                  })),
                },
                {
                  heading: suburbsLabel[locale],
                  links: MARKET_SUBURBS.map((suburb) => ({
                    path: suburbSeoPath(suburb),
                    label: suburbDisplayName(suburb),
                  })),
                },
              ].map(({ heading, links }) => (
                <div className="mt-5" key={heading}>
                  <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-gray-600 min-[760px]:text-left">
                    {heading}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 min-[760px]:justify-start">
                    {links.map(({ path, label }) => (
                      <Link
                        key={path}
                        href={withLocale(path)}
                        className="inline-flex items-center rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-black/70 transition-colors hover:border-brand-500 hover:text-brand-700"
                      >
                        {label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}

              <nav
                className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-xs text-black sm:text-sm min-[760px]:justify-start"
                aria-label={t.footerLegalNavAria}
              >
                <Link
                  href={withLocale("/about")}
                  className="font-medium text-black/70 underline-offset-2 decoration-black/10 hover:text-brand-700 hover:underline hover:decoration-brand-500"
                >
                  {t.footerNavAbout}
                </Link>
                <span className="select-none text-black/15" aria-hidden>
                  |
                </span>
                <Link
                  href={withLocale("/faq")}
                  className="font-medium text-black/70 underline-offset-2 decoration-black/10 hover:text-brand-700 hover:underline hover:decoration-brand-500"
                >
                  {footerFaqLabel(locale)}
                </Link>
                <span className="select-none text-black/15" aria-hidden>
                  |
                </span>
                <Link
                  href={withLocale("/terms")}
                  className="font-medium text-black/70 underline-offset-2 decoration-black/10 hover:text-brand-700 hover:underline hover:decoration-brand-500"
                >
                  {t.footerNavTerms}
                </Link>
                <span className="select-none text-black/15" aria-hidden>
                  |
                </span>
                <Link
                  href={withLocale("/privacy")}
                  className="font-medium text-black/70 underline-offset-2 decoration-black/10 hover:text-brand-700 hover:underline hover:decoration-brand-500"
                >
                  {t.footerNavPrivacy}
                </Link>
                <span className="select-none text-black/15" aria-hidden>
                  |
                </span>
                <Link
                  href={withLocale("/child-safety")}
                  className="font-medium text-black/70 underline-offset-2 decoration-black/10 hover:text-brand-700 hover:underline hover:decoration-brand-500"
                >
                  {t.footerNavChildSafety}
                </Link>
                <span className="select-none text-black/15" aria-hidden>
                  |
                </span>
                <Link
                  href={withLocale("/contact")}
                  className="font-medium text-black/70 underline-offset-2 decoration-black/10 hover:text-brand-700 hover:underline hover:decoration-brand-500"
                >
                  {t.footerNavContact}
                </Link>
              </nav>
            </div>
          </div>
        </footer>
        <StoreQrDialog codes={storeCodes} onClose={() => setStoreCodes(null)} />
      </main>
    </SiteShellProvider>
  );
}

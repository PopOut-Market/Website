import { CITY_NAMES, MARKET_CITIES, type MarketCityId } from "@/lib/market-cities";
import type { Locale } from "@/lib/site-i18n";

/**
 * The site's directory: how a reader (and a crawler) reaches every landing page
 * once the footer stopped listing them one by one.
 *
 * Until 2026-12-03 the footer carried 31 pills (hubs and guides, 10 categories,
 * 9 regions, 8 suburbs) on every page. For most landing pages that was the only
 * way in. The footer now has three short columns, and its "Explore" link opens
 * /explore, which lists every landing page; nothing was deleted (the owner's
 * call, 2026-12-03: keep every page, reach it by another path). Each landing page is
 * therefore two clicks from anywhere on the site.
 *
 * The labels below moved here from components/site-chrome.tsx unchanged.
 */

export function suburbHubLabel(locale: Locale): string {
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

export function comparisonHubLabel(locale: Locale): string {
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

export function graduationGuideLabel(locale: Locale): string {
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

export function regionsLabel(locale: Locale): string {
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

export const suburbsLabel: Record<Locale, string> = {
  en: "Melbourne suburbs",
  ko: "멜버른 동네별 중고거래",
  "zh-Hans": "墨尔本各街区二手",
  "zh-Hant": "墨爾本各街區二手",
  ja: "メルボルンの街別中古",
  vi: "Đồ cũ theo vùng ngoại ô Melbourne",
  fr: "Banlieues de Melbourne",
  es: "Barrios de Melbourne",
};

export function categoriesLabel(locale: Locale): string {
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

/** The footer's three column headings, and the accessible name of the columns' nav. */
export const FOOTER_HEADINGS: Record<
  Locale,
  { product: string; company: string; explore: string; nav: string }
> = {
  en: { product: "Product", company: "Company", explore: "Explore", nav: "Site links" },
  "zh-Hans": { product: "产品", company: "公司", explore: "探索", nav: "网站导航" },
  "zh-Hant": { product: "產品", company: "公司", explore: "探索", nav: "網站導覽" },
  ko: { product: "서비스", company: "회사", explore: "둘러보기", nav: "사이트 링크" },
  ja: { product: "サービス", company: "会社", explore: "探す", nav: "サイトリンク" },
  vi: { product: "Sản phẩm", company: "Công ty", explore: "Khám phá", nav: "Liên kết trang" },
  fr: { product: "Produit", company: "Entreprise", explore: "Explorer", nav: "Liens du site" },
  es: { product: "Producto", company: "Empresa", explore: "Explorar", nav: "Enlaces del sitio" },
};

/** The footer's one link to /explore. */
export const EXPLORE_LINK_LABEL: Record<Locale, string> = {
  en: "Cities, areas and guides",
  "zh-Hans": "城市、区域和指南",
  "zh-Hant": "城市、區域與指南",
  ko: "도시·지역·가이드",
  ja: "都市・エリア・ガイド",
  vi: "Thành phố, khu vực và hướng dẫn",
  fr: "Villes, quartiers et guides",
  es: "Ciudades, zonas y guías",
};

export type ExploreCopy = {
  h1: string;
  intro: string;
  cities: string;
  areas: string;
  guides: string;
  compare: string;
  more: string;
};

export const EXPLORE_COPY: Record<Locale, ExploreCopy> = {
  en: {
    h1: "Cities, areas and guides",
    intro:
      "Everything on this site in one place: second-hand and rooms for rent in each city, Melbourne by area and by category, our guides, and how PopOut compares with other apps.",
    cities: "By city",
    areas: "Melbourne by area",
    guides: "Guides",
    compare: "Compare",
    more: "More about second-hand in Melbourne",
  },
  "zh-Hans": {
    h1: "城市、区域和指南",
    intro:
      "网站上的所有页面都在这里：每个城市的二手和合租，按区域、按分类逛墨尔本二手，我们写的指南，以及 PopOut 和别的 App 的对比。",
    cities: "按城市",
    areas: "墨尔本各区域",
    guides: "指南",
    compare: "对比",
    more: "更多墨尔本二手信息",
  },
  "zh-Hant": {
    h1: "城市、區域與指南",
    intro:
      "網站上的所有頁面都在這裡：每個城市的二手與合租，依區域、依分類逛墨爾本二手，我們寫的指南，以及 PopOut 和別的 App 的比較。",
    cities: "依城市",
    areas: "墨爾本各區域",
    guides: "指南",
    compare: "比較",
    more: "更多墨爾本二手資訊",
  },
  ko: {
    h1: "도시·지역·가이드",
    intro:
      "이 사이트의 모든 페이지를 한곳에 모았습니다. 도시별 중고거래와 쉐어, 지역별·카테고리별 멜버른 중고, 가이드, 그리고 PopOut과 다른 앱의 비교까지.",
    cities: "도시별",
    areas: "멜버른 지역별",
    guides: "가이드",
    compare: "비교",
    more: "멜버른 중고거래 더 보기",
  },
  ja: {
    h1: "都市・エリア・ガイド",
    intro:
      "このサイトのすべてのページをここにまとめました。都市ごとの中古品とシェア、エリア別・カテゴリー別のメルボルンの中古、ガイド、そして PopOut とほかのアプリの比較。",
    cities: "都市別",
    areas: "メルボルンのエリア",
    guides: "ガイド",
    compare: "比較",
    more: "メルボルンの中古についてもっと",
  },
  vi: {
    h1: "Thành phố, khu vực và hướng dẫn",
    intro:
      "Mọi trang trên trang web này ở một nơi: đồ cũ và phòng ở ghép ở từng thành phố, đồ cũ Melbourne theo khu vực và danh mục, các bài hướng dẫn, và so sánh PopOut với các ứng dụng khác.",
    cities: "Theo thành phố",
    areas: "Melbourne theo khu vực",
    guides: "Hướng dẫn",
    compare: "So sánh",
    more: "Thêm về đồ cũ ở Melbourne",
  },
  fr: {
    h1: "Villes, quartiers et guides",
    intro:
      "Toutes les pages du site au même endroit : l'occasion et les colocations dans chaque ville, Melbourne par quartier et par catégorie, nos guides, et la comparaison entre PopOut et d'autres applis.",
    cities: "Par ville",
    areas: "Melbourne par quartier",
    guides: "Guides",
    compare: "Comparer",
    more: "En savoir plus sur l'occasion à Melbourne",
  },
  es: {
    h1: "Ciudades, zonas y guías",
    intro:
      "Todas las páginas del sitio en un solo lugar: segunda mano y pisos compartidos en cada ciudad, Melbourne por zona y por categoría, nuestras guías y cómo se compara PopOut con otras apps.",
    cities: "Por ciudad",
    areas: "Melbourne por zona",
    guides: "Guías",
    compare: "Comparar",
    more: "Más sobre segunda mano en Melbourne",
  },
};

/**
 * The four keyword landing pages. Before /explore nothing outside the four linked
 * to them (they link only to each other), so they were reachable from the sitemap
 * alone. Labels follow each page's own H1.
 */
export const KEYWORD_PAGES: { path: string; label: Record<Locale, string> }[] = [
  {
    path: "/melbourne-second-hand-app",
    label: {
      en: "Melbourne, Australia second-hand app",
      "zh-Hans": "澳洲墨尔本二手 App",
      "zh-Hant": "澳洲墨爾本二手 App",
      ko: "호주 멜버른 중고거래 앱",
      ja: "オーストラリア・メルボルンの中古アプリ",
      vi: "App đồ cũ tại Melbourne, Úc",
      fr: "Appli d'occasion à Melbourne, Australie",
      es: "App de segunda mano en Melbourne, Australia",
    },
  },
  {
    path: "/melbourne-second-hand-market",
    label: {
      en: "Melbourne second-hand market",
      "zh-Hans": "墨尔本二手市场",
      "zh-Hant": "墨爾本二手市場",
      ko: "멜버른 중고 시장",
      ja: "メルボルンの中古マーケット",
      vi: "Chợ đồ cũ Melbourne",
      fr: "Marché d'occasion à Melbourne",
      es: "Mercado de segunda mano en Melbourne",
    },
  },
  {
    path: "/melbourne-second-hand-marketplace",
    label: {
      en: "Melbourne second-hand marketplace",
      "zh-Hans": "墨尔本二手交易平台",
      "zh-Hant": "墨爾本二手交易平台",
      ko: "멜버른 중고 거래 플랫폼",
      ja: "メルボルンの中古売買アプリ",
      vi: "Nền tảng mua bán đồ cũ Melbourne",
      fr: "Plateforme d'occasion à Melbourne",
      es: "Plataforma de segunda mano en Melbourne",
    },
  },
  {
    path: "/melbourne-cbd-second-hand-marketplace",
    label: {
      en: "Melbourne CBD second-hand marketplace",
      "zh-Hans": "墨尔本CBD二手市场",
      "zh-Hant": "墨爾本CBD二手市場",
      ko: "멜버른 CBD 중고마켓",
      ja: "メルボルンCBDの中古マーケット",
      vi: "Chợ đồ cũ Melbourne CBD",
      fr: "Marché d'occasion Melbourne CBD",
      es: "Mercado de segunda mano en Melbourne CBD",
    },
  },
];

/** The comparison pages, by their competitor's name, which needs no translation. */
export const COMPARISON_PAGES = [
  { path: "/comparison/gumtree", label: "PopOut vs Gumtree" },
  { path: "/comparison/facebook-marketplace", label: "PopOut vs Facebook Marketplace" },
] as const;

/**
 * Each city's second-hand and rentals pages. Melbourne has its own URLs; the
 * other three open /market and /housing on that city (`?city=`, read by
 * lib/market-city-store.ts) until they get crawlable routes of their own, which
 * wait until a city has enough live listings to carry a page. Swap the paths here
 * when they do.
 */
export function cityPages(
  locale: Locale,
): { id: MarketCityId; name: string; market: string; housing: string }[] {
  return MARKET_CITIES.map(({ id }) => ({
    id,
    name: CITY_NAMES[locale][id],
    market: id === "melbourne" ? "/market" : `/market?city=${id}`,
    housing: id === "melbourne" ? "/housing" : `/housing?city=${id}`,
  }));
}

import type { Locale } from "@/lib/site-i18n";

/**
 * The cities the market can be browsed in, as the app has them (app-v2
 * src/shared/config/cities.ts, origin/main 2026-12-02). The state code scopes the
 * feed: without it `get_home_feed` fills a Sydney suburb with Melbourne listings.
 * The default suburb is what a city opens on, with the app's display name.
 */
export type MarketCityId = "melbourne" | "sydney" | "brisbane" | "perth";

export type MarketCity = {
  id: MarketCityId;
  /** English name, used after a suburb ("Haymarket, Sydney"). */
  name: string;
  stateCode: "VIC" | "NSW" | "QLD" | "WA";
  /** "Today" for a listing's dates is the date in its city. */
  timeZone: string;
  defaultSuburb: { id: number; name: string; center: [number, number] };
};

export const MARKET_CITIES: readonly MarketCity[] = [
  {
    id: "melbourne",
    name: "Melbourne",
    stateCode: "VIC",
    timeZone: "Australia/Melbourne",
    defaultSuburb: { id: 244, name: "Melbourne CBD", center: [-37.827553195, 144.97986161133016] },
  },
  {
    id: "sydney",
    name: "Sydney",
    stateCode: "NSW",
    timeZone: "Australia/Sydney",
    defaultSuburb: {
      id: 1000805,
      name: "Sydney CBD",
      center: [-33.868456842125646, 151.20841632545893],
    },
  },
  {
    id: "brisbane",
    name: "Brisbane",
    stateCode: "QLD",
    timeZone: "Australia/Brisbane",
    defaultSuburb: {
      id: 1001015,
      name: "Brisbane City",
      center: [-27.4700276210102, 153.026143863178],
    },
  },
  {
    id: "perth",
    name: "Perth",
    stateCode: "WA",
    timeZone: "Australia/Perth",
    defaultSuburb: {
      id: 2000291,
      name: "Perth CBD",
      center: [-31.9559451858714, 115.858318884624],
    },
  },
];

export const DEFAULT_MARKET_CITY: MarketCityId = "melbourne";

export function marketCity(id: MarketCityId): MarketCity {
  return MARKET_CITIES.find((city) => city.id === id) ?? MARKET_CITIES[0]!;
}

export function isMarketCityId(value: unknown): value is MarketCityId {
  return MARKET_CITIES.some((city) => city.id === value);
}

/** The app's city names (welcome_city_*). */
export const CITY_NAMES: Record<Locale, Record<MarketCityId, string>> = {
  en: { melbourne: "Melbourne", sydney: "Sydney", brisbane: "Brisbane", perth: "Perth" },
  "zh-Hans": { melbourne: "墨尔本", sydney: "悉尼", brisbane: "布里斯班", perth: "珀斯" },
  "zh-Hant": { melbourne: "墨爾本", sydney: "雪梨", brisbane: "布里斯本", perth: "珀斯" },
  ko: { melbourne: "멜버른", sydney: "시드니", brisbane: "브리즈번", perth: "퍼스" },
  ja: { melbourne: "メルボルン", sydney: "シドニー", brisbane: "ブリスベン", perth: "パース" },
  vi: { melbourne: "Melbourne", sydney: "Sydney", brisbane: "Brisbane", perth: "Perth" },
  fr: { melbourne: "Melbourne", sydney: "Sydney", brisbane: "Brisbane", perth: "Perth" },
  es: { melbourne: "Melbourne", sydney: "Sídney", brisbane: "Brisbane", perth: "Perth" },
};

/**
 * The /market heading where the page's SEO title names no city. English, Simplified
 * Chinese and Korean use their SEO title, split at the city's name.
 */
export const CITY_HEADING_TEMPLATE: Record<Locale, string> = {
  en: "{city}, Australia Second-Hand Market",
  "zh-Hans": "澳洲{city}二手市集",
  "zh-Hant": "澳洲{city}二手市集",
  ko: "호주 {city} 중고마켓",
  ja: "オーストラリア・{city}の中古マーケット",
  vi: "Chợ đồ cũ {city}, Úc",
  fr: "Marché d’occasion à {city}, Australie",
  es: "Mercado de segunda mano en {city}, Australia",
};

export const CITY_PICKER_LABEL: Record<Locale, string> = {
  en: "Change city",
  "zh-Hans": "切换城市",
  "zh-Hant": "切換城市",
  ko: "도시 변경",
  ja: "都市を変更",
  vi: "Đổi thành phố",
  fr: "Changer de ville",
  es: "Cambiar de ciudad",
};

/**
 * The area shown above the feed. Melbourne keeps the site's own label ("CBD",
 * "Carlton, Melbourne"); elsewhere the app's: the city's default by its display
 * name, any other suburb followed by its city.
 */
export function cityAreaLabel(
  city: MarketCity,
  suburb: { id: number; name: string },
  melbourneLabel: (name: string) => string,
): string {
  if (city.id === "melbourne") return melbourneLabel(suburb.name);
  if (suburb.id === city.defaultSuburb.id) return city.defaultSuburb.name;
  return `${suburb.name}, ${city.name}`;
}

import type { Metadata } from "next";
import { COPY, type Locale } from "@/lib/site-i18n";
import { CITY_HEADING_TEMPLATE, CITY_NAMES } from "@/lib/market-cities";
import { localizedAlternates, siteUrl, OG_IMAGE } from "@/lib/seo";
import { toLocalePath } from "@/lib/site-locale-routing";

type SeoEntry = {
  title: string;
  description: string;
  keywords?: string[];
};

// Localized SEO copy per logical path. `en` is the fallback for any locale that
// is not translated yet, so partial language coverage is always safe.
//
// GEO note: the app is open in four cities, Melbourne, Sydney, Brisbane and
// Perth (lib/market-cities.ts). Brand-level copy ("/", "/about", "/faq") names all
// four; the Melbourne landing pages stay about Melbourne, and "/market" and
// "/housing" keep one "Melbourne" because their heading switches city. Never name
// a city whose suburbs are not active in the app.
//
// The old "more Australian cities coming soon" clause was removed from every
// locale on purpose: it named no city and no date, it is the kind of claim that
// cannot be checked, and an answer engine was repeating it back verbatim as
// though it were a fact about the product. scripts/check-claims.mjs fails on it.
// Scope is stated in the present tense instead: the four cities and a suburb floor.
// NOTE: "/" and "/about" say "more than 2,300 suburbs" (or the locale's spelling):
// 2,324 were active on 2026-12-03 (VIC 336, NSW 941, QLD 651, WA 396). Page bodies
// read the floor from lib/site-stats.ts; metadata is authored copy in 8 locales, so
// it is written out here. Re-check with
//   GET /rest/v1/suburbs?select=id&is_active=eq.true   (Prefer: count=exact)
// and update all 8 strings together if the count ever falls below the floor.
const SEO_COPY: Record<string, Partial<Record<Locale, SeoEntry>>> = {
  "/why-popout": {
    en: {
      title: "Why PopOut | PopOut Market",
      description:
        "See how PopOut’s Trust Meter and no-show deposits help neighbours buy and sell secondhand with confidence.",
    },
    ko: {
      title: "왜 PopOut일까? | PopOut Market",
      description:
        "동네 중고 거래에서 누구를 믿을지, 신뢰도와 노쇼 보증금이 어떻게 도움이 되는지 알아보자.",
    },
    "zh-Hans": {
      title: "为什么选 PopOut | PopOut Market",
      description: "看看靠谱值和爽约保证金怎样帮邻居们放心见面、买卖二手好物。",
    },
    "zh-Hant": {
      title: "為什麼選 PopOut | PopOut Market",
      description: "看看靠譜值和爽約保證金，怎麼幫鄰居安心見面、買賣二手好物。",
    },
    ja: {
      title: "PopOutを選ぶ理由 | PopOut Market",
      description:
        "信頼度と無断キャンセル保証金が、ご近所での中古品の受け渡しにどう役立つかを紹介します。",
    },
    vi: {
      title: "Vì sao chọn PopOut? | PopOut Market",
      description:
        "Độ uy tín và tiền cọc giữ hẹn giúp bạn yên tâm hơn khi mua bán đồ cũ trong khu phố.",
    },
    fr: {
      title: "Pourquoi PopOut ? | PopOut Market",
      description:
        "Découvrez comment le niveau de confiance et les cautions de rendez-vous facilitent les échanges d’occasion entre voisins.",
    },
    es: {
      title: "¿Por qué PopOut? | PopOut Market",
      description:
        "Descubre cómo el nivel de confianza y los depósitos por inasistencia ayudan a comprar y vender de segunda mano entre vecinos.",
    },
  },
  "/": {
    es: {
      title: "PopOut Market | App de segunda mano y habitaciones en Australia",
      description:
        "PopOut Market es la app de barrio para comprar y vender de segunda mano y encontrar habitación en piso compartido o vivienda en alquiler, abierta en más de 2.300 barrios de Melbourne, Sídney, Brisbane y Perth (Australia). Busca por barrio, chatea en 8 idiomas y trata con vecinos verificados cerca de ti.",
    },
    fr: {
      title: "PopOut Market | Appli d'occasion et colocation en Australie",
      description:
        "PopOut Market est l'appli de quartier pour acheter et vendre d'occasion et trouver une colocation ou un logement à louer, ouverte dans plus de 2 300 quartiers à Melbourne, Sydney, Brisbane et Perth (Australie). Cherchez par quartier, discutez en 8 langues et échangez avec des voisins vérifiés près de chez vous.",
    },
    vi: {
      title: "PopOut Market | App mua bán đồ cũ và tìm phòng ở ghép tại Úc",
      description:
        "PopOut Market là ứng dụng khu phố để mua bán đồ cũ và tìm phòng ở ghép hoặc nhà nguyên căn cho thuê, đã mở tại hơn 2.300 khu vực ở Melbourne, Sydney, Brisbane và Perth (Úc). Tìm theo khu vực, chat với bản dịch 8 ngôn ngữ và giao dịch trực tiếp với hàng xóm đã xác minh gần bạn.",
    },
    "zh-Hant": {
      title: "PopOut Market | 澳洲二手交易與合租找房 App",
      description:
        "PopOut Market 是澳洲（Australia）的社區生活 App：買賣二手、找合租房間與整層出租的房源，已在墨爾本、雪梨、布里斯本和珀斯開放超過 2,300 個城區。依區探索身邊的二手好物與房源，支援 8 種語言聊天翻譯，與附近經過驗證的鄰居當面交易。",
    },
    ja: {
      title: "PopOut Market | オーストラリアの中古売買・シェアハウス探しアプリ",
      description:
        "PopOut Marketは、オーストラリア（Australia）のご近所アプリ。中古品の売買に加えて、シェアハウスの部屋や賃貸物件も探せます。メルボルン、シドニー、ブリスベン、パースの2,300以上のサバーブで利用でき、地域ごとに探して、8言語の翻訳チャットで認証済みのご近所さんと直接やり取りできます。",
    },
    en: {
      title: "PopOut Market | Australia Second-Hand Marketplace & Room Rentals",
      description:
        "PopOut Market is the neighbourhood app for buying and selling second-hand and finding a room or a whole place to rent, open in more than 2,300 suburbs across Melbourne, Sydney, Brisbane and Perth. Browse by suburb, chat in 8 languages, and deal with verified neighbours nearby.",
      keywords: [
        "Australia second hand app",
        "Australia second hand marketplace",
        "second hand app Australia",
        "Melbourne second hand marketplace",
        "Sydney second hand marketplace",
        "Brisbane second hand",
        "Perth second hand",
        "room share Melbourne",
        "rooms for rent Sydney",
        "share house Brisbane",
        "rooms for rent Perth",
        "student second hand app",
        "multilingual marketplace app",
        "neighbourhood app Australia",
      ],
    },
    "zh-Hans": {
      title: "PopOut Market | 澳洲二手交易与合租找房 App",
      description:
        "PopOut Market 是澳大利亚（Australia）的邻里生活 App：买卖二手、找合租房间和整租房源，已在墨尔本、悉尼、布里斯班和珀斯开放超过 2,300 个区。按区发现身边的二手好物和房源，支持 8 种语言聊天翻译，和附近通过核验的邻居当面交易。",
      keywords: [
        "澳洲二手",
        "澳大利亚二手",
        "澳洲二手App",
        "墨尔本二手",
        "悉尼二手",
        "布里斯班二手",
        "珀斯二手",
        "墨尔本租房",
        "悉尼租房",
        "澳洲合租",
        "同城二手交易",
        "留学生二手",
      ],
    },
    ko: {
      title: "PopOut Market | 호주 중고거래 & 쉐어하우스 앱",
      description:
        "PopOut Market은 호주(Australia) 동네 생활 앱입니다. 중고 물품을 사고팔고 쉐어룸과 렌트 매물을 찾을 수 있으며, 멜버른·시드니·브리즈번·퍼스의 서버브 2,300곳 이상에서 이용할 수 있습니다. 동네별로 찾고, 8개 언어 채팅 번역으로 인증된 이웃과 직거래하세요.",
      keywords: [
        "호주 중고거래",
        "호주 중고거래 앱",
        "멜버른 중고",
        "시드니 중고",
        "브리즈번 중고",
        "퍼스 중고",
        "멜버른 쉐어",
        "시드니 쉐어하우스",
        "동네 중고거래",
        "유학생 중고",
      ],
    },
  },
  "/market": {
    ...Object.fromEntries(
      (["zh-Hant", "ja", "vi", "fr", "es"] as const).map((locale) => [
        locale,
        {
          title:
            CITY_HEADING_TEMPLATE[locale].replace("{city}", CITY_NAMES[locale].melbourne) +
            " | PopOut Market",
          description: COPY[locale].homeMarketSubtitle,
        },
      ]),
    ),
    en: {
      title: "Melbourne, Australia Second-Hand Market | PopOut Market",
      description:
        "Browse Melbourne second-hand listings by suburb and trade locally with PopOut Market — a second-hand market for Melbourne, Australia.",
      keywords: [
        "Australia second hand market",
        "second hand market Australia",
        "Melbourne second hand market",
        "Melbourne second hand app",
        "Melbourne market listings",
        "buy and sell nearby Melbourne",
        "Melbourne suburb marketplace",
      ],
    },
    "zh-Hans": {
      title: "澳洲墨尔本二手市集 | PopOut Market",
      description:
        "按郊区浏览澳大利亚墨尔本的二手商品，对比附近的闲置好物，用 PopOut Market 在墨尔本市区与 CBD 社区进行同城二手交易。",
      keywords: [
        "澳洲二手市集",
        "澳大利亚二手",
        "墨尔本二手市集",
        "墨尔本二手",
        "墨尔本二手商品",
        "同城二手交易",
        "墨尔本附近二手",
      ],
    },
    ko: {
      title: "호주 멜버른 중고마켓 | PopOut Market",
      description:
        "동네별로 호주 멜버른 중고 매물을 둘러보고 주변의 가까운 물건을 비교하세요. PopOut Market로 멜버른 시내와 CBD에서 동네 중고거래를 시작하세요.",
      keywords: [
        "호주 중고마켓",
        "호주 멜버른 중고",
        "멜버른 중고마켓",
        "멜버른 중고",
        "멜버른 중고 매물",
        "동네 중고거래",
        "멜버른 직거래",
      ],
    },
  },
  "/housing": {
    en: {
      title: "Rooms and Whole Places for Rent in Melbourne, Australia | PopOut Market",
      description:
        "Browse rooms and whole places for rent in Melbourne, Australia, by suburb, with the weekly rent on every listing. Message the lister in the PopOut app.",
    },
    "zh-Hans": {
      title: "澳洲墨尔本合租和整租 | PopOut Market",
      description:
        "按区浏览澳大利亚墨尔本的合租和整租房源，每条都写明每周租金和所在区。在 PopOut App 里联系发布人。",
    },
    "zh-Hant": {
      title: "澳洲墨爾本合租與整租 | PopOut Market",
      description:
        "依區瀏覽澳洲墨爾本的合租與整租房源，每則都寫明每週租金和所在區。在 PopOut App 裡聯絡刊登者。",
    },
    ko: {
      title: "호주 멜버른 쉐어 & 렌트 | PopOut Market",
      description:
        "호주 멜버른의 쉐어와 렌트 매물을 동네별로 둘러보세요. 매물마다 주당 렌트비와 동네가 나와 있어요. 게시자에게는 PopOut 앱에서 연락하세요.",
    },
    ja: {
      title: "オーストラリア・メルボルンのシェア・賃貸 | PopOut Market",
      description:
        "オーストラリア・メルボルンのシェアハウスと賃貸物件を地区ごとに探せます。どの物件にも週ごとの家賃と地区を掲載。掲載者への連絡は PopOut アプリから。",
    },
    vi: {
      title: "Ở ghép và thuê nhà tại Melbourne, Úc | PopOut Market",
      description:
        "Xem phòng ở ghép và nhà cho thuê tại Melbourne, Úc theo khu vực, mỗi tin đều ghi tiền thuê theo tuần và khu vực. Liên hệ người đăng trong ứng dụng PopOut.",
    },
    fr: {
      title: "Colocation et location à Melbourne, Australie | PopOut Market",
      description:
        "Parcourez les colocations et les logements à louer à Melbourne, en Australie, par quartier, avec le loyer hebdomadaire sur chaque annonce. Contactez l’annonceur dans l’app PopOut.",
    },
    es: {
      title: "Compartir y alquilar en Melbourne, Australia | PopOut Market",
      description:
        "Explora habitaciones compartidas y viviendas en alquiler en Melbourne, Australia, por barrio, con el alquiler semanal en cada anuncio. Contacta con quien publica en la app PopOut.",
    },
  },
  "/about": {
    es: {
      title: "Sobre PopOut Market | Segunda mano y alquiler en Australia",
      description:
        "Conoce PopOut Market, la app gratuita para comprar y vender de segunda mano y encontrar habitación o vivienda en alquiler por barrio en Melbourne, Sídney, Brisbane y Perth, con chat traducido a 8 idiomas y cuentas verificadas con un número de móvil australiano y una única comprobación de ubicación.",
    },
    fr: {
      title: "À propos de PopOut Market | Occasion et colocation en Australie",
      description:
        "Découvrez comment PopOut Market aide les habitants et les étudiants internationaux de Melbourne, Sydney, Brisbane et Perth à acheter et vendre d'occasion et à trouver une colocation : recherche par quartier, messagerie en 8 langues et comptes vérifiés avec un numéro de mobile australien et un contrôle de localisation ponctuel.",
    },
    vi: {
      title: "Giới thiệu PopOut Market | Đồ cũ và ở ghép tại Úc",
      description:
        "Tìm hiểu về PopOut Market: ứng dụng miễn phí để mua bán đồ cũ và tìm phòng ở ghép theo khu vực tại Melbourne, Sydney, Brisbane và Perth, nhắn tin với bản dịch 8 ngôn ngữ, tài khoản xác minh bằng số điện thoại di động Úc cùng một lần kiểm tra vị trí duy nhất.",
    },
    "zh-Hant": {
      title: "關於 PopOut Market｜澳洲同城二手與合租 App",
      description:
        "認識 PopOut Market：免費的澳洲（Australia）社區生活 App，在墨爾本、雪梨、布里斯本和珀斯依城區買賣二手、找合租與整層出租的房源，內建 8 種語言翻譯聊天，帳號以澳洲手機號碼驗證與一次性的位置確認。已開放超過 2,300 個城區。",
    },
    ja: {
      title: "PopOut Market とは | オーストラリアの中古売買・シェアハウス探しアプリ",
      description:
        "PopOut Market は、メルボルン、シドニー、ブリスベン、パースで使える無料のご近所アプリです。地域ごとに中古品を売り買いし、シェアハウスの部屋や賃貸物件も探せます。8言語の翻訳チャット付きで、アカウントはオーストラリアの携帯電話番号と一度きりの位置情報チェックで認証されます。",
    },
    en: {
      title: "About PopOut Market | Second-Hand & Rentals in Four Australian Cities",
      description:
        "Learn how PopOut Market helps people in Melbourne, Sydney, Brisbane and Perth, international students included, buy and sell second-hand and find rooms and homes to rent, with suburb-first discovery, chat in eight languages and accounts verified by an Australian mobile number and a one-time location check.",
      keywords: [
        "Australia second hand marketplace",
        "Melbourne second hand marketplace",
        "Sydney second hand marketplace",
        "room share Australia",
        "student second hand app",
        "safe second hand trading",
        "multilingual marketplace app",
      ],
    },
    "zh-Hans": {
      title: "关于 PopOut Market | 澳洲同城二手交易和租房 App",
      description:
        "了解 PopOut Market 如何帮助墨尔本、悉尼、布里斯班和珀斯的本地居民和留学生买卖二手、找合租和整租房源：按区发现，8 种语言沟通，账号通过澳洲手机号和一次性定位核验。已开放超过 2,300 个区。",
      keywords: [
        "澳洲二手市场",
        "澳大利亚二手",
        "墨尔本二手市场",
        "悉尼二手",
        "澳洲租房",
        "留学生二手App",
        "多语言二手平台",
      ],
    },
    ko: {
      title: "PopOut Market 소개 | 호주 동네 중고거래 & 쉐어 앱",
      description:
        "PopOut Market이 멜버른·시드니·브리즈번·퍼스의 현지인과 유학생이 중고를 사고팔고 쉐어룸과 렌트를 구하도록 어떻게 돕는지 알아보세요. 동네 중심 탐색, 8개 언어 소통, 호주 휴대폰 번호와 한 번의 위치 확인으로 인증한 계정. 서버브 2,300곳 이상에서 이용할 수 있습니다.",
      keywords: [
        "호주 중고마켓",
        "멜버른 중고마켓",
        "시드니 중고",
        "호주 쉐어하우스",
        "유학생 중고 앱",
        "다국어 중고 플랫폼",
      ],
    },
  },
  "/faq": {
    es: {
      title: "Preguntas frecuentes | PopOut Market, segunda mano y alquiler en Australia",
      description:
        "Preguntas frecuentes sobre PopOut Market en Melbourne, Sídney, Brisbane y Perth: comprar y vender de segunda mano, buscar habitación o vivienda en alquiler, publicar anuncios y chat con traducción.",
    },
    fr: {
      title: "FAQ | PopOut Market, occasion et colocation en Australie",
      description:
        "Questions fréquentes sur PopOut Market à Melbourne, Sydney, Brisbane et Perth : acheter et vendre d'occasion, trouver une colocation ou un logement à louer, publier une annonce et discuter avec traduction.",
    },
    vi: {
      title: "Câu hỏi thường gặp | PopOut Market đồ cũ và ở ghép tại Úc",
      description:
        "Giải đáp các câu hỏi thường gặp về PopOut Market tại Melbourne, Sydney, Brisbane và Perth: đăng tin nhanh với AI, tìm phòng ở ghép, hỗ trợ đa ngôn ngữ và giao dịch gặp mặt an toàn hơn trong khu phố.",
    },
    "zh-Hant": {
      title: "PopOut Market 常見問題 FAQ｜澳洲二手交易與合租",
      description:
        "PopOut Market 常見問題：免費 App 怎麼用、在墨爾本、雪梨、布里斯本和珀斯如何刊登與買賣二手、怎麼找合租與整層出租的房源、多語言聊天翻譯，以及更安全的面交流程。",
    },
    ja: {
      title: "よくある質問 FAQ | PopOut Market オーストラリアの中古・シェアハウスアプリ",
      description:
        "メルボルン、シドニー、ブリスベン、パースでの PopOut Market の使い方に関するよくある質問。中古品の出品と売買、シェアハウスや賃貸の探し方、多言語チャット（自動翻訳付き）、安心の対面手渡し取引をわかりやすく解説します。",
    },
    en: {
      title: "PopOut Market FAQ | Second-Hand & Room Rentals in Australia",
      description:
        "Frequently asked questions about PopOut in Melbourne, Sydney, Brisbane and Perth: posting faster, finding a room or a place to rent, talking across languages, and trading second-hand with clearer safety workflows.",
    },
    "zh-Hans": {
      title: "常见问题 FAQ | 澳洲二手交易和合租 PopOut Market",
      description:
        "关于 PopOut 在墨尔本、悉尼、布里斯班和珀斯怎么用的常见问题：更快发布二手、找合租和整租房源、跨语言沟通，以及更清晰的安全交易流程。",
    },
    ko: {
      title: "자주 묻는 질문 FAQ | 호주 중고거래 & 쉐어 PopOut Market",
      description:
        "멜버른·시드니·브리즈번·퍼스에서 PopOut을 쓰는 방법에 대한 자주 묻는 질문입니다. 빠른 등록, 쉐어룸과 렌트 찾기, 다국어 소통, 더 명확한 안전 거래 방식을 안내합니다.",
    },
  },
  // The site directory the footer's "Explore" column links to (lib/site-directory.ts).
  "/explore": {
    en: {
      title: "Explore PopOut Market | Cities, Melbourne Areas, Categories and Guides",
      description:
        "Every page on the PopOut Market site in one place: second-hand and rooms for rent in Melbourne, Sydney, Brisbane and Perth, Melbourne's areas and suburbs, second-hand categories, guides and comparisons.",
    },
    "zh-Hans": {
      title: "探索 PopOut Market | 城市、墨尔本区域、分类和指南",
      description:
        "PopOut Market 网站的所有页面都在这里：墨尔本、悉尼、布里斯班、珀斯的二手和合租，墨尔本各区域和街区，二手分类，指南和平台对比。",
    },
    "zh-Hant": {
      title: "探索 PopOut Market｜城市、墨爾本區域、分類與指南",
      description:
        "PopOut Market 網站的所有頁面都在這裡：墨爾本、雪梨、布里斯本、珀斯的二手與合租，墨爾本各區域與街區，二手分類，指南與平台比較。",
    },
    ko: {
      title: "PopOut Market 둘러보기 | 도시·멜버른 지역·카테고리·가이드",
      description:
        "PopOut Market 사이트의 모든 페이지를 한곳에서: 멜버른·시드니·브리즈번·퍼스의 중고거래와 쉐어, 멜버른 지역과 동네, 중고 카테고리, 가이드와 비교.",
    },
    ja: {
      title: "PopOut Market を探す | 都市・メルボルンのエリア・カテゴリー・ガイド",
      description:
        "PopOut Market サイトの全ページをひとつに：メルボルン、シドニー、ブリスベン、パースの中古品とシェア、メルボルンのエリアと街、中古のカテゴリー、ガイドと比較。",
    },
    vi: {
      title: "Khám phá PopOut Market | Thành phố, khu vực Melbourne, danh mục và hướng dẫn",
      description:
        "Mọi trang của PopOut Market ở một nơi: đồ cũ và phòng ở ghép ở Melbourne, Sydney, Brisbane và Perth, các khu vực và vùng ngoại ô Melbourne, danh mục đồ cũ, hướng dẫn và so sánh.",
    },
    fr: {
      title: "Explorer PopOut Market | Villes, quartiers de Melbourne, catégories et guides",
      description:
        "Toutes les pages du site PopOut Market au même endroit : occasion et colocations à Melbourne, Sydney, Brisbane et Perth, quartiers de Melbourne, catégories d'occasion, guides et comparatifs.",
    },
    es: {
      title: "Explora PopOut Market | Ciudades, zonas de Melbourne, categorías y guías",
      description:
        "Todas las páginas de PopOut Market en un solo lugar: segunda mano y pisos compartidos en Melbourne, Sídney, Brisbane y Perth, zonas y barrios de Melbourne, categorías de segunda mano, guías y comparativas.",
    },
  },
};

// og:locale value per locale.
const OG_LOCALE: Record<Locale, string> = {
  en: "en_AU",
  "zh-Hans": "zh_CN",
  "zh-Hant": "zh_TW",
  ko: "ko_KR",
  ja: "ja_JP",
  vi: "vi_VN",
  fr: "fr_FR",
  es: "es_ES",
};

function seoEntry(path: string, locale: Locale): SeoEntry | null {
  const byPath = SEO_COPY[path];
  if (!byPath) return null;
  return byPath[locale] ?? byPath.en ?? null;
}

/**
 * Localized <title> for a logical path, or null when the path has no localized
 * SEO copy. Used client-side to keep the browser tab title in sync when the
 * language is switched without a full reload (server generateMetadata only runs
 * on a fresh request). Returns null for untranslated pages so their own
 * server-rendered title is left untouched.
 */
/** Whether a path has SEO copy written in this locale, rather than the English fallback. */
export function hasOwnSeoCopy(path: string, locale: Locale): boolean {
  return Boolean(SEO_COPY[path]?.[locale]);
}

export function localizedTitle(path: string, locale: Locale): string | null {
  return seoEntry(path, locale)?.title ?? null;
}

/**
 * Localized meta description for a logical path, or null when there is none.
 *
 * Used by pages that render their own server-side intro paragraph and want it to
 * say the same thing the description says — the alternative is a second, drifting
 * copy of the same sentence in `lib/site-i18n.ts`.
 */
export function localizedDescription(path: string, locale: Locale): string | null {
  return seoEntry(path, locale)?.description ?? null;
}

/**
 * Build localized Next.js Metadata for a logical path + locale:
 * - localized <title>/<description>/keywords (en fallback)
 * - self-referential canonical for the current locale
 * - full hreflang alternates (8 locales + x-default)
 * - Open Graph with the localized URL and og:locale
 *
 * `title.absolute` is used so the page title is not wrapped again by the root
 * layout's "%s | PopOut Market" template (which would duplicate the brand).
 */
export function localizedMetadata(path: string, locale: Locale): Metadata {
  const entry = seoEntry(path, locale);
  const selfPath = toLocalePath(path, locale);
  const base = siteUrl().replace(/\/$/, "");

  const meta: Metadata = {
    alternates: {
      canonical: selfPath,
      languages: localizedAlternates(path),
    },
  };

  if (entry) {
    meta.title = { absolute: entry.title };
    meta.description = entry.description;
    if (entry.keywords) meta.keywords = entry.keywords;
    meta.openGraph = {
      title: entry.title,
      description: entry.description,
      url: `${base}${selfPath}`,
      type: "website",
      siteName: "PopOut Market",
      locale: OG_LOCALE[locale],
      images: [OG_IMAGE],
    };
  }

  return meta;
}

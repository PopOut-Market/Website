import type { Locale } from "@/lib/site-i18n";

/**
 * Copy for the listing page (/market/p/<id>), taken word for word from the mobile
 * app's locale files (app-v2 src/i18n/locales, origin/main 2026-12-02) so the page
 * reads like the app's own listing screen. The key each field came from is noted;
 * `startChat` is the web page's main button, where the app has Chat: it opens this
 * listing in the app (a QR code on a computer). `download` names the heart icon beside it.
 */
export type ListingDetailCopy = {
  /** app: post_status_available */
  available: string;
  /** app: post_status_reserved */
  reserved: string;
  /** app: post_status_sold */
  sold: string;
  /** app: home_price_free */
  free: string;
  /** app: post_created_just_now */
  justNow: string;
  /** app: post_created_minutes_ago */
  minutesAgo: string;
  /** app: post_created_hours_ago */
  hoursAgo: string;
  /** app: post_created_days_ago */
  daysAgo: string;
  /** app: post_created_weeks_ago */
  weeksAgo: string;
  /** app: post_created_months_ago */
  monthsAgo: string;
  /** app: post_view_count_one */
  viewsOne: string;
  /** app: post_view_count_other */
  viewsOther: string;
  /** app: post_section_description */
  description: string;
  /** app: post_section_meetup */
  meetup: string;
  /** app: post_section_more_from_seller */
  moreFromSeller: string;
  /** app: trust_label */
  trustLabel: string;
  /** app: trust_new_user */
  newUser: string;
  /** app: community_see_original */
  seeOriginal: string;
  /** app: community_see_translation */
  seeTranslation: string;
  /** app: chat_translated */
  translated: string;
  /** app: meetup_no_distance_in_suburb */
  inSuburb: string;
  /** app: post_share_a11y */
  share: string;
  /** app: rewards_invite_copied */
  copied: string;
  /** app: common_back */
  back: string;
  /** app: post_not_found_title */
  notFoundTitle: string;
  /** app: post_not_found_subtitle */
  notFoundSubtitle: string;
  /** Web only: accessible name of the heart icon, which also opens the app. */
  download: string;
  /** Web only: the main button's text. */
  startChat: string;
};

export const listingDetailCopy: Record<Locale, ListingDetailCopy> = {
  en: {
    available: "Available",
    reserved: "Reserved",
    sold: "Sold",
    free: "FREE",
    justNow: "Just now",
    minutesAgo: "{minutes}m ago",
    hoursAgo: "{hours}h ago",
    daysAgo: "{days}d ago",
    weeksAgo: "{weeks}w ago",
    monthsAgo: "{months}mo ago",
    viewsOne: "{count} view",
    viewsOther: "{count} views",
    description: "Description",
    meetup: "Where to meet up",
    moreFromSeller: "More from this seller",
    trustLabel: "Trust\nMeter",
    newUser: "New user",
    seeOriginal: "See original",
    seeTranslation: "Translate",
    translated: "Translated",
    inSuburb: "in {suburb}",
    share: "Share",
    copied: "Copied",
    back: "Back",
    notFoundTitle: "Post not found",
    notFoundSubtitle: "It may have been removed or is no longer available",
    download: "Download PopOut",
    startChat: "Start a chat",
  },
  "zh-Hans": {
    available: "可售",
    reserved: "已预留",
    sold: "已售出",
    free: "免费",
    justNow: "刚刚",
    minutesAgo: "{minutes} 分钟前",
    hoursAgo: "{hours} 小时前",
    daysAgo: "{days} 天前",
    weeksAgo: "{weeks} 周前",
    monthsAgo: "{months} 个月前",
    viewsOne: "{count} 次浏览",
    viewsOther: "{count} 次浏览",
    description: "描述",
    meetup: "在哪儿见面",
    moreFromSeller: "此卖家的其他商品",
    trustLabel: "靠谱值",
    newUser: "新用户",
    seeOriginal: "查看原文",
    seeTranslation: "查看翻译",
    translated: "已翻译",
    inSuburb: "位于 {suburb}",
    share: "分享",
    copied: "已复制",
    back: "返回",
    notFoundTitle: "未找到帖子",
    notFoundSubtitle: "可能已被删除或不再可用",
    download: "下载 PopOut",
    startChat: "开始聊天",
  },
  "zh-Hant": {
    available: "可售",
    reserved: "已預留",
    sold: "已售出",
    free: "免費",
    justNow: "剛剛",
    minutesAgo: "{minutes} 分鐘前",
    hoursAgo: "{hours} 小時前",
    daysAgo: "{days} 天前",
    weeksAgo: "{weeks} 週前",
    monthsAgo: "{months} 個月前",
    viewsOne: "{count} 次瀏覽",
    viewsOther: "{count} 次瀏覽",
    description: "描述",
    meetup: "在哪裡見面",
    moreFromSeller: "此賣家的其他商品",
    trustLabel: "靠譜值",
    newUser: "新用戶",
    seeOriginal: "查看原文",
    seeTranslation: "查看翻譯",
    translated: "已翻譯",
    inSuburb: "位於 {suburb}",
    share: "分享",
    copied: "已複製",
    back: "返回",
    notFoundTitle: "找不到這則貼文",
    notFoundSubtitle: "可能已被刪除或不再可用",
    download: "下載 PopOut",
    startChat: "開始聊天",
  },
  ko: {
    available: "판매중",
    reserved: "예약중",
    sold: "판매 완료",
    free: "무료",
    justNow: "방금 전",
    minutesAgo: "{minutes}분 전",
    hoursAgo: "{hours}시간 전",
    daysAgo: "{days}일 전",
    weeksAgo: "{weeks}주 전",
    monthsAgo: "{months}개월 전",
    viewsOne: "조회 {count}회",
    viewsOther: "조회 {count}회",
    description: "설명",
    meetup: "만남 장소",
    moreFromSeller: "판매자의 다른 게시물",
    trustLabel: "신뢰도",
    newUser: "신규 유저",
    seeOriginal: "원문 보기",
    seeTranslation: "번역 보기",
    translated: "번역됨",
    inSuburb: "{suburb} 안",
    share: "공유",
    copied: "복사됨",
    back: "뒤로",
    notFoundTitle: "게시물을 찾을 수 없어요",
    notFoundSubtitle: "삭제되었거나 더 이상 이용할 수 없어요",
    download: "PopOut 다운로드",
    startChat: "채팅 시작하기",
  },
  ja: {
    available: "販売中",
    reserved: "予約済み",
    sold: "販売済み",
    free: "無料",
    justNow: "たった今",
    minutesAgo: "{minutes}分前",
    hoursAgo: "{hours}時間前",
    daysAgo: "{days}日前",
    weeksAgo: "{weeks}週間前",
    monthsAgo: "{months}か月前",
    viewsOne: "{count} 回閲覧",
    viewsOther: "{count} 回閲覧",
    description: "説明",
    meetup: "待ち合わせ場所",
    moreFromSeller: "この出品者のその他の商品",
    trustLabel: "信頼度",
    newUser: "新規ユーザー",
    seeOriginal: "原文を見る",
    seeTranslation: "翻訳を見る",
    translated: "翻訳済み",
    inSuburb: "{suburb} 内",
    share: "シェア",
    copied: "コピーしました",
    back: "戻る",
    notFoundTitle: "投稿が見つかりません",
    notFoundSubtitle: "削除されたか、利用できなくなった可能性があります",
    download: "PopOutをダウンロード",
    startChat: "チャットを始める",
  },
  vi: {
    available: "Còn hàng",
    reserved: "Đã giữ",
    sold: "Đã bán",
    free: "MIỄN PHÍ",
    justNow: "Vừa xong",
    minutesAgo: "{minutes} phút trước",
    hoursAgo: "{hours} giờ trước",
    daysAgo: "{days} ngày trước",
    weeksAgo: "{weeks} tuần trước",
    monthsAgo: "{months} tháng trước",
    viewsOne: "{count} lượt xem",
    viewsOther: "{count} lượt xem",
    description: "Mô tả",
    meetup: "Nơi gặp mặt",
    moreFromSeller: "Sản phẩm khác của người bán",
    trustLabel: "Độ uy tín",
    newUser: "Người dùng mới",
    seeOriginal: "Xem bản gốc",
    seeTranslation: "Xem bản dịch",
    translated: "Đã dịch",
    inSuburb: "tại {suburb}",
    share: "Chia sẻ",
    copied: "Đã sao chép",
    back: "Quay lại",
    notFoundTitle: "Không tìm thấy bài đăng",
    notFoundSubtitle: "Có thể bài đăng đã bị xóa hoặc không còn khả dụng",
    download: "Tải PopOut",
    startChat: "Bắt đầu trò chuyện",
  },
  fr: {
    available: "Disponible",
    reserved: "Réservé",
    sold: "Vendu",
    free: "GRATUIT",
    justNow: "À l’instant",
    minutesAgo: "Il y a {minutes} min",
    hoursAgo: "Il y a {hours} h",
    daysAgo: "Il y a {days} j",
    weeksAgo: "Il y a {weeks} sem",
    monthsAgo: "Il y a {months} mois",
    viewsOne: "{count} vue",
    viewsOther: "{count} vues",
    description: "Description",
    meetup: "Où se retrouver",
    moreFromSeller: "Autres annonces du vendeur",
    trustLabel: "Niveau de\nconfiance",
    newUser: "Nouveau membre",
    seeOriginal: "Voir l'original",
    seeTranslation: "Traduire",
    translated: "Traduit",
    inSuburb: "à {suburb}",
    share: "Partager",
    copied: "Copié",
    back: "Retour",
    notFoundTitle: "Annonce introuvable",
    notFoundSubtitle: "Elle a peut-être été supprimée ou n'est plus disponible",
    download: "Télécharger PopOut",
    startChat: "Démarrer une discussion",
  },
  es: {
    available: "Disponible",
    reserved: "Reservado",
    sold: "Vendido",
    free: "GRATIS",
    justNow: "Ahora mismo",
    minutesAgo: "Hace {minutes} min",
    hoursAgo: "Hace {hours} h",
    daysAgo: "Hace {days} d",
    weeksAgo: "Hace {weeks} sem",
    monthsAgo: "Hace {months} meses",
    viewsOne: "{count} vista",
    viewsOther: "{count} vistas",
    description: "Descripción",
    meetup: "Dónde quedar",
    moreFromSeller: "Más artículos de este vendedor",
    trustLabel: "Nivel de\nconfianza",
    newUser: "Nuevo usuario",
    seeOriginal: "Ver original",
    seeTranslation: "Traducir",
    translated: "Traducido",
    inSuburb: "en {suburb}",
    share: "Compartir",
    copied: "Copiado",
    back: "Atrás",
    notFoundTitle: "Publicación no encontrada",
    notFoundSubtitle: "Es posible que se haya eliminado o ya no esté disponible",
    download: "Descargar PopOut",
    startChat: "Iniciar un chat",
  },
};

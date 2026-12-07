import type { Locale } from "./site-i18n";

type FeedCopy = {
  market: string;
  rooms: string;
  entire: string;
};

export const browseFeedCopy: Record<Locale, FeedCopy> = {
  en: {
    market: "Secondhand near {area}",
    rooms: "Room shares near {area}",
    entire: "Rentals near {area}",
  },
  "zh-Hans": {
    market: "{area}附近的二手商品",
    rooms: "{area}附近的合租房",
    entire: "{area}附近的整租房",
  },
  "zh-Hant": {
    market: "{area}附近的二手商品",
    rooms: "{area}附近的分租房",
    entire: "{area}附近的整租房",
  },
  ko: {
    market: "{area} 근처 중고거래",
    rooms: "{area} 근처 쉐어하우스",
    entire: "{area} 근처 집 전체 임대",
  },
  ja: {
    market: "{area}周辺の中古品",
    rooms: "{area}周辺のシェア物件",
    entire: "{area}周辺の貸切物件",
  },
  vi: {
    market: "Đồ cũ gần {area}",
    rooms: "Phòng ở ghép gần {area}",
    entire: "Nhà nguyên căn gần {area}",
  },
  fr: {
    market: "Occasions près de {area}",
    rooms: "Colocations près de {area}",
    entire: "Logements entiers près de {area}",
  },
  es: {
    market: "Segunda mano cerca de {area}",
    rooms: "Habitaciones cerca de {area}",
    entire: "Viviendas cerca de {area}",
  },
};

export const mapControlsCopy: Record<
  Locale,
  { closeMap: string; zoomIn: string; zoomOut: string; attribution: string; mapboxHome: string }
> = {
  en: {
    closeMap: "Close map",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    attribution: "Show or hide map attribution",
    mapboxHome: "Mapbox homepage",
  },
  "zh-Hans": {
    closeMap: "关闭地图",
    zoomIn: "放大",
    zoomOut: "缩小",
    attribution: "显示或隐藏地图来源",
    mapboxHome: "Mapbox 主页",
  },
  "zh-Hant": {
    closeMap: "關閉地圖",
    zoomIn: "放大",
    zoomOut: "縮小",
    attribution: "顯示或隱藏地圖來源",
    mapboxHome: "Mapbox 首頁",
  },
  ko: {
    closeMap: "지도 닫기",
    zoomIn: "확대",
    zoomOut: "축소",
    attribution: "지도 저작자 표시 전환",
    mapboxHome: "Mapbox 홈페이지",
  },
  ja: {
    closeMap: "地図を閉じる",
    zoomIn: "拡大",
    zoomOut: "縮小",
    attribution: "地図の帰属表示を切り替える",
    mapboxHome: "Mapbox ホームページ",
  },
  vi: {
    closeMap: "Đóng bản đồ",
    zoomIn: "Phóng to",
    zoomOut: "Thu nhỏ",
    attribution: "Hiện hoặc ẩn thông tin ghi công bản đồ",
    mapboxHome: "Trang chủ Mapbox",
  },
  fr: {
    closeMap: "Fermer la carte",
    zoomIn: "Zoom avant",
    zoomOut: "Zoom arrière",
    attribution: "Afficher ou masquer les crédits de la carte",
    mapboxHome: "Accueil de Mapbox",
  },
  es: {
    closeMap: "Cerrar el mapa",
    zoomIn: "Acercar",
    zoomOut: "Alejar",
    attribution: "Mostrar u ocultar los créditos del mapa",
    mapboxHome: "Página de inicio de Mapbox",
  },
};

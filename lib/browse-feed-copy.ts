import type { Locale } from "./site-i18n";

type FeedCopy = {
  market: string;
  marketCollectionName: string;
  rooms: string;
  entire: string;
};

export const browseFeedCopy: Record<Locale, FeedCopy> = {
  en: {
    market: "Secondhand in {area}",
    rooms: "Rooms in {area}",
    entire: "Whole places in {area}",
    marketCollectionName: "Secondhand near {area}",
  },
  "zh-Hans": {
    market: "{area}的二手",
    rooms: "{area}的合租",
    entire: "{area}的整租",
    marketCollectionName: "{area}附近的二手商品",
  },
  "zh-Hant": {
    market: "{area}的二手",
    rooms: "{area}的合租",
    entire: "{area}的整租",
    marketCollectionName: "{area}附近的二手商品",
  },
  ko: {
    market: "{area} 중고",
    rooms: "{area} 쉐어",
    entire: "{area} 렌트",
    marketCollectionName: "{area} 근처 중고거래",
  },
  ja: {
    market: "{area}の中古品",
    rooms: "{area}のシェア",
    entire: "{area}の貸切物件",
    marketCollectionName: "{area}周辺の中古品",
  },
  vi: {
    market: "Đồ cũ tại {area}",
    rooms: "Phòng ở ghép tại {area}",
    entire: "Nhà nguyên căn tại {area}",
    marketCollectionName: "Đồ cũ gần {area}",
  },
  fr: {
    market: "Occasions à {area}",
    rooms: "Colocations à {area}",
    entire: "Logements entiers à {area}",
    marketCollectionName: "Occasions près de {area}",
  },
  es: {
    market: "Segunda mano en {area}",
    rooms: "Pisos compartidos en {area}",
    entire: "Viviendas en {area}",
    marketCollectionName: "Segunda mano cerca de {area}",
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

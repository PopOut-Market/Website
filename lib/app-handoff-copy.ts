import type { Locale } from "@/lib/site-i18n";

type HandoffCopy = {
  title: string;
  hint: string;
  open: string;
  link: string;
  copy: string;
  copied: string;
  manual: string;
};
export const HANDOFF_COPY: Record<Locale, HandoffCopy> = {
  en: {
    title: "Open in PopOut",
    hint: "If the app or store doesn’t open, use this browser’s menu to open in Safari or Chrome. You can also copy this link and paste it into your browser.",
    open: "Open PopOut",
    link: "Post link",
    copy: "Copy link",
    copied: "Link copied",
    manual: "Select and copy the link.",
  },
  ko: {
    title: "PopOut에서 열기",
    hint: "앱이나 스토어가 열리지 않으면 브라우저 메뉴에서 Safari 또는 Chrome으로 여세요. 아래 링크를 복사해 브라우저에 붙여 넣어도 됩니다.",
    open: "PopOut 열기",
    link: "게시물 링크",
    copy: "링크 복사",
    copied: "링크를 복사했어요",
    manual: "게시물 링크를 선택해서 복사해 주세요.",
  },
  "zh-Hans": {
    title: "在 PopOut 中打开",
    hint: "如果应用或商店无法打开，请通过浏览器菜单在 Safari 或 Chrome 中打开。也可以复制下方链接，粘贴到浏览器中。",
    open: "打开 PopOut",
    link: "帖子链接",
    copy: "复制链接",
    copied: "链接已复制",
    manual: "请选择并复制链接。",
  },
  "zh-Hant": {
    title: "在 PopOut 中開啟",
    hint: "如果應用程式或商店無法開啟，請透過瀏覽器選單在 Safari 或 Chrome 中開啟。也可以複製下方連結，貼到瀏覽器中。",
    open: "開啟 PopOut",
    link: "貼文連結",
    copy: "複製連結",
    copied: "連結已複製",
    manual: "請選取並複製連結。",
  },
  ja: {
    title: "PopOutで開く",
    hint: "アプリやストアが開かない場合は、ブラウザのメニューからSafariまたはChromeで開いてください。下のリンクをコピーしてブラウザに貼り付けることもできます。",
    open: "PopOutを開く",
    link: "投稿リンク",
    copy: "リンクをコピー",
    copied: "リンクをコピーしました",
    manual: "リンクを選択してコピーしてください。",
  },
  vi: {
    title: "Mở trong PopOut",
    hint: "Nếu ứng dụng hoặc cửa hàng không mở, hãy dùng menu trình duyệt để mở trong Safari hoặc Chrome. Bạn cũng có thể sao chép liên kết bên dưới và dán vào trình duyệt.",
    open: "Mở PopOut",
    link: "Liên kết bài đăng",
    copy: "Sao chép liên kết",
    copied: "Đã sao chép liên kết",
    manual: "Chọn và sao chép liên kết.",
  },
  fr: {
    title: "Ouvrir dans PopOut",
    hint: "Si l’application ou la boutique ne s’ouvre pas, utilisez le menu du navigateur pour ouvrir dans Safari ou Chrome. Vous pouvez aussi copier le lien ci-dessous et le coller dans votre navigateur.",
    open: "Ouvrir PopOut",
    link: "Lien de la publication",
    copy: "Copier le lien",
    copied: "Lien copié",
    manual: "Sélectionnez et copiez le lien.",
  },
  es: {
    title: "Abrir en PopOut",
    hint: "Si la app o la tienda no se abre, usa el menú del navegador para abrir en Safari o Chrome. También puedes copiar el enlace de abajo y pegarlo en tu navegador.",
    open: "Abrir PopOut",
    link: "Enlace de la publicación",
    copy: "Copiar enlace",
    copied: "Enlace copiado",
    manual: "Selecciona y copia el enlace.",
  },
};

export function handoffLocale(value: string | null): Locale {
  return value && Object.hasOwn(HANDOFF_COPY, value) ? (value as Locale) : "en";
}

import type { Locale } from "@/lib/site-i18n";
import { GOOGLE_PLAY_URL } from "@/lib/site-config";

// A public signup hint, not proof of eligibility. The app validates it at signup.
export function inviteCode(token: string): string | null {
  return /^i-([a-z0-9]{4})$/i.exec(token)?.[1].toUpperCase() ?? null;
}

export function playInstallUrl(token: string): string {
  const code = inviteCode(token);
  if (!code) return GOOGLE_PLAY_URL;
  const url = new URL(GOOGLE_PLAY_URL);
  url.searchParams.set("referrer", "invite_code=" + code);
  return url.href;
}

const copy: Record<Locale, [string, string, string]> = {
  en: ["Invite code", "Enter this code when you sign up for PopOut.", "Invite link"],
  ko: ["초대 코드", "PopOut 가입 시 이 코드를 입력하세요.", "초대 링크"],
  "zh-Hans": ["邀请码", "注册 PopOut 时请输入此邀请码。", "邀请链接"],
  "zh-Hant": ["邀請碼", "註冊 PopOut 時請輸入此邀請碼。", "邀請連結"],
  ja: ["招待コード", "PopOut の登録時にこのコードを入力してください。", "招待リンク"],
  vi: ["Mã mời", "Nhập mã này khi đăng ký PopOut.", "Liên kết mời"],
  fr: [
    "Code d’invitation",
    "Saisissez ce code à votre inscription sur PopOut.",
    "Lien d’invitation",
  ],
  es: [
    "Código de invitación",
    "Introduce este código al registrarte en PopOut.",
    "Enlace de invitación",
  ],
};

export function inviteCard(token: string, locale: Locale) {
  const code = inviteCode(token);
  if (!code) return null;
  const [label, description, link] = copy[locale];
  return {
    code,
    label,
    title: label + " " + code,
    description,
    link,
    locale,
    playUrl: playInstallUrl(token),
  };
}

export type InviteCard = NonNullable<ReturnType<typeof inviteCard>>;

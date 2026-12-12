import type { Locale } from "./site-i18n";

type FeatureTile = { title: string; body: string };
type HomeFeatures = {
  secondhand: [FeatureTile, FeatureTile, FeatureTile];
  housing: [FeatureTile, FeatureTile, FeatureTile];
  verified: string;
  reliable: string;
  missed: string;
  deposit: string;
  hold: string;
  released: string;
  message: string;
  sent: string;
  host: string;
  phoneVerified: string;
  filters: string[];
};

export const homeFeatures: Record<Locale, HomeFeatures> = {
  en: {
    secondhand: [
      {
        title: "Real neighbours",
        body: "Australian number and suburb, checked. Overseas scammers stay out.",
      },
      {
        title: "See who flakes, before you meet",
        body: "Every neighbour has a Trust Meter. Every good trade lifts it. Repeated no-shows drag it down.",
      },
      {
        title: "Flake, and it costs you",
        body: "Sellers can ask for a small deposit. Turn up and it's never charged.",
      },
    ],
    housing: [
      {
        title: "Never pay just to say hi",
        body: "Message any host for free. No fees, no paywall.",
      },
      {
        title: "Skip the endless scroll",
        body: "Find your room in seconds. Filter by move-in, stay, budget and who it suits.",
      },
      {
        title: "Real locals only",
        body: "Every host verifies an Australian number and suburb. Overseas bond scammers stay out.",
      },
    ],
    verified: "Verified · Carlton",
    reliable: "Always turns up",
    missed: "Two no-shows",
    deposit: "No-show deposit",
    hold: "Held on the buyer's card",
    released: "Turned up · never charged",
    message: "Hi! Is the room still free?",
    sent: "Sent free",
    host: "Host · Southbank",
    phoneVerified: "Australian number verified",
    filters: ["Move in ASAP", "6 mos+", "Women only", "Parking", "Under $350"],
  },
  ko: {
    secondhand: [
      {
        title: "인증된 동네 이웃",
        body: "호주 번호와 동네를 확인한다. 해외 사기꾼이 끼어들 틈이 없다.",
      },
      {
        title: "약속 지킬 사람, 만나기 전에",
        body: "이웃마다 신뢰도 (Trust Meter)가 있다. 좋은 거래를 할 때마다 올라가고, 노쇼가 반복되면 내려간다.",
      },
      {
        title: "노쇼엔 대가가 따른다",
        body: "판매자가 소액 보증금을 요청할 수 있다. 약속에 나오면 결제되지 않는다.",
      },
    ],
    housing: [
      {
        title: "첫 메시지부터 무료",
        body: "어떤 집주인에게든 무료로 메시지를 보낸다. 이용료도 유료 장벽도 없다.",
      },
      {
        title: "끝없는 스크롤은 그만",
        body: "입주일, 거주 기간, 예산, 입주 조건으로 내 방을 금방 찾는다.",
      },
      {
        title: "진짜 현지인만",
        body: "집주인도 호주 번호와 동네를 인증한다. 해외 보증금 사기꾼은 들어올 수 없다.",
      },
    ],
    verified: "인증 완료 · 칼튼",
    reliable: "늘 약속을 지킴",
    missed: "노쇼 두 번",
    deposit: "노쇼 보증금",
    hold: "구매자 카드에 승인 보류",
    released: "약속에 나옴 · 결제 없음",
    message: "안녕! 방 아직 있어?",
    sent: "무료 전송",
    host: "집주인 · 사우스뱅크",
    phoneVerified: "호주 번호 인증 완료",
    filters: ["즉시 입주", "6개월 이상", "여성 전용", "주차 가능", "$350 미만"],
  },
  "zh-Hans": {
    secondhand: [
      {
        title: "身边的真邻居",
        body: "澳洲手机号和所在街区都要验证。境外骗子进不来。",
      },
      {
        title: "谁爱放鸽子，见面前就知道",
        body: "每位邻居都有靠谱值 (Trust Meter)。每次愉快交易都会加分，屡次爽约会扣分。",
      },
      {
        title: "放鸽子有代价",
        body: "卖家可以要求一小笔保证金。按约到场，一分钱也不扣。",
      },
    ],
    housing: [
      {
        title: "打个招呼不用付钱",
        body: "联系哪位房东都免费，没有手续费，也不用开会员。",
      },
      {
        title: "找房不用一直刷",
        body: "按入住时间、租期、预算和入住条件筛选，几秒就找到合适的房间。",
      },
      {
        title: "只限本地房东",
        body: "每位房东都要验证澳洲手机号和所在街区。境外押金骗子进不来。",
      },
    ],
    verified: "已验证 · 卡尔顿",
    reliable: "每次都赴约",
    missed: "爽约两次",
    deposit: "防爽约保证金",
    hold: "在买家卡上预授权",
    released: "按约到场 · 未扣款",
    message: "你好！房间还在吗？",
    sent: "已免费发送",
    host: "房东 · 南岸",
    phoneVerified: "澳洲手机号已验证",
    filters: ["尽快入住", "6 个月以上", "仅限女性", "有车位", "低于 $350"],
  },
  "zh-Hant": {
    secondhand: [
      {
        title: "就在附近的真鄰居",
        body: "澳洲手機門號和所在街區都要驗證。境外詐騙進不來。",
      },
      {
        title: "誰愛放鴿子，見面前就知道",
        body: "每位鄰居都有靠譜值 (Trust Meter)。每次愉快交易都會加分，屢次爽約會扣分。",
      },
      {
        title: "放鴿子有代價",
        body: "賣家可以要求一小筆保證金。依約到場，一毛錢也不扣。",
      },
    ],
    housing: [
      {
        title: "打聲招呼不用付錢",
        body: "聯絡哪位房東都免費，沒有手續費，也不用買會員。",
      },
      {
        title: "找房不用一直滑",
        body: "按入住時間、租期、預算和入住條件篩選，幾秒就找到適合的房間。",
      },
      {
        title: "只限在地房東",
        body: "每位房東都要驗證澳洲手機門號和所在街區。境外押金詐騙進不來。",
      },
    ],
    verified: "已驗證 · 卡爾頓",
    reliable: "每次都赴約",
    missed: "爽約兩次",
    deposit: "防爽約保證金",
    hold: "在買家卡上預先授權",
    released: "依約到場 · 未扣款",
    message: "嗨！房間還在嗎？",
    sent: "已免費傳送",
    host: "房東 · 南岸",
    phoneVerified: "澳洲門號已驗證",
    filters: ["儘快入住", "6 個月以上", "限女性", "有車位", "低於 $350"],
  },
  ja: {
    secondhand: [
      {
        title: "ご近所さんは認証済み",
        body: "豪州の電話番号と居住エリアを確認。海外からの詐欺を防ぐ。",
      },
      {
        title: "約束を守る人か、会う前に",
        body: "誰にでも信頼度 (Trust Meter) がある。気持ちよく取引するたびに上がり、すっぽかしを繰り返すと下がる。",
      },
      {
        title: "すっぽかすと代償がある",
        body: "売り手は少額の保証金を求められる。約束どおり来れば請求はゼロ。",
      },
    ],
    housing: [
      {
        title: "最初のひと言から無料",
        body: "どの貸し手にも無料でメッセージ。手数料も有料登録も不要。",
      },
      {
        title: "延々とスクロールしなくていい",
        body: "入居日、期間、予算、入居条件で絞れば、部屋がすぐ見つかる。",
      },
      {
        title: "貸し手も地元の人だけ",
        body: "全員が豪州の電話番号と居住エリアを認証。海外からの敷金詐欺を防ぐ。",
      },
    ],
    verified: "認証済み · カールトン",
    reliable: "いつも約束どおり",
    missed: "すっぽかし2回",
    deposit: "無断欠席の保証金",
    hold: "買い手のカードで与信枠を確保",
    released: "約束どおり到着 · 請求なし",
    message: "こんにちは！まだ空いていますか？",
    sent: "無料で送信済み",
    host: "貸し手 · サウスバンク",
    phoneVerified: "豪州の電話番号を認証済み",
    filters: ["即入居", "6か月以上", "女性限定", "駐車場あり", "$350未満"],
  },
  vi: {
    secondhand: [
      {
        title: "Hàng xóm đã xác minh",
        body: "Kiểm tra số điện thoại Úc và khu đang sống. Kẻ lừa đảo ở nước ngoài không lọt vào.",
      },
      {
        title: "Biết ai hay lỡ hẹn",
        body: "Mỗi người đều có Độ uy tín (Trust Meter). Mỗi giao dịch suôn sẻ đều giúp tăng điểm. Bùng hẹn nhiều lần sẽ bị trừ điểm.",
      },
      {
        title: "Bùng hẹn có cái giá của nó",
        body: "Người bán có thể yêu cầu cọc một khoản nhỏ. Đến như đã hẹn thì không bị trừ tiền.",
      },
    ],
    housing: [
      {
        title: "Chào hỏi chẳng mất phí",
        body: "Nhắn cho bất kỳ chủ nhà nào cũng miễn phí. Không phí, không cần mua gói.",
      },
      {
        title: "Tìm phòng khỏi lướt mãi",
        body: "Lọc theo ngày dọn vào, thời gian ở, ngân sách và đối tượng phù hợp. Tìm phòng trong vài giây.",
      },
      {
        title: "Chỉ chủ nhà tại địa phương",
        body: "Chủ nhà nào cũng xác minh số Úc và khu đang sống. Kẻ lừa tiền cọc từ nước ngoài không lọt vào.",
      },
    ],
    verified: "Đã xác minh · Carlton",
    reliable: "Luôn đến như hẹn",
    missed: "Bùng hẹn hai lần",
    deposit: "Cọc giữ hẹn",
    hold: "Tạm giữ trên thẻ người mua",
    released: "Đã đến · không trừ tiền",
    message: "Chào bạn! Phòng còn trống không?",
    sent: "Đã gửi miễn phí",
    host: "Chủ nhà · Southbank",
    phoneVerified: "Đã xác minh số Úc",
    filters: ["Dọn vào ngay", "Từ 6 tháng", "Chỉ nữ", "Có chỗ đậu xe", "Dưới $350"],
  },
  fr: {
    secondhand: [
      {
        title: "De vrais voisins",
        body: "Numéro australien et quartier vérifiés. Les escrocs de l’étranger restent dehors.",
      },
      {
        title: "Avant de sortir, voyez qui tient parole",
        body: "Chaque voisin a un Niveau de confiance (Trust Meter). Chaque échange réussi fait monter le score. Les rendez-vous manqués à répétition le font baisser.",
      },
      {
        title: "Poser un lapin a un prix",
        body: "Le vendeur peut demander une petite caution. Au rendez-vous, rien n’est débité.",
      },
    ],
    housing: [
      {
        title: "Dire bonjour, c’est gratuit",
        body: "Écrivez gratuitement à chaque hôte. Ni frais ni abonnement.",
      },
      {
        title: "Trouvez sans défiler sans fin",
        body: "Date d’entrée, durée, budget, profil recherché. Quelques filtres et vous trouvez votre chambre.",
      },
      {
        title: "Des hôtes du coin uniquement",
        body: "Chaque hôte fait vérifier son numéro australien et son quartier. Pas d’arnaques à la caution depuis l’étranger.",
      },
    ],
    verified: "Vérifiée · Carlton",
    reliable: "Toujours au rendez-vous",
    missed: "Deux lapins posés",
    deposit: "Caution de rendez-vous",
    hold: "Bloquée sur la carte de l’acheteur",
    released: "Au rendez-vous · aucun débit",
    message: "Bonjour ! La chambre est toujours libre ?",
    sent: "Envoyé gratuitement",
    host: "Hôte · Southbank",
    phoneVerified: "Numéro australien vérifié",
    filters: [
      "Dès que possible",
      "6 mois et plus",
      "Femmes uniquement",
      "Parking",
      "Moins de 350 $",
    ],
  },
  es: {
    secondhand: [
      {
        title: "Vecinos de verdad",
        body: "Comprobamos el número australiano y el barrio. Los estafadores del extranjero se quedan fuera.",
      },
      {
        title: "Mira quién cumple antes de quedar",
        body: "Cada vecino tiene un Nivel de confianza (Trust Meter). Cada buena compraventa suma puntos. Dejar plantados a los demás repetidamente resta puntos.",
      },
      {
        title: "Dar plantón tiene un precio",
        body: "El vendedor puede pedir un pequeño depósito. Si acudes a la cita, nunca se cobra.",
      },
    ],
    housing: [
      {
        title: "Saludar siempre es gratis",
        body: "Escribe gratis a cualquier anfitrión. Sin comisiones ni suscripciones.",
      },
      {
        title: "Encuentra habitación sin tanto buscar",
        body: "Filtra por fecha de entrada, estancia, presupuesto y a quién va dirigida. Encuentra habitación en segundos.",
      },
      {
        title: "Solo anfitriones de la zona",
        body: "Cada anfitrión verifica su número australiano y su barrio. Así se evitan las estafas de fianzas desde el extranjero.",
      },
    ],
    verified: "Verificada · Carlton",
    reliable: "Siempre acude",
    missed: "Dos plantones",
    deposit: "Depósito por inasistencia",
    hold: "Retenido en la tarjeta del comprador",
    released: "Acudió · sin cargo",
    message: "¡Hola! ¿Sigue libre la habitación?",
    sent: "Enviado gratis",
    host: "Anfitrión · Southbank",
    phoneVerified: "Número australiano verificado",
    filters: [
      "Entrada inmediata",
      "6 meses o más",
      "Solo mujeres",
      "Aparcamiento",
      "Menos de $350",
    ],
  },
};

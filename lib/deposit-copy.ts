import type { Locale } from "@/lib/site-i18n";

export const depositCopy = {
  en: {
    title: "No-show bonds",
    intro:
      "When you arrange a meetup, the seller may request a small bond. It is charged only if you do not attend and have not contacted the seller.",
    sections: [
      {
        heading: "When the bond is placed on your card",
        bullets: [
          "Stripe processes your card number. PopOut does not store it.",
          "A hold is placed 1 day before the meetup, or straight away if the meetup is sooner.",
          "A hold is not a charge. Your bank may show it as pending.",
        ],
      },
      {
        heading: "When it is charged",
        bullets: [
          "You did not attend and did not notify the seller.",
          "The seller reports it within 24 hours, and the PopOut team reads the chat and arrival records before deciding.",
          "If the no-show cannot be confirmed, you are not charged.",
        ],
      },
      {
        heading: "When it is released",
        bullets: [
          "The trade goes ahead.",
          "Either of you cancels before the meetup time.",
          "No report within 24 hours, or the report is not upheld.",
        ],
      },
      {
        heading: "Where the money goes",
        bullets: [
          "Stripe pays the bond to the seller. PopOut does not take a commission.",
          "The seller pays the card fee: 1.65% + A$0.30.",
          "It shows on your statement as POPOUT* NO-SHOW BOND.",
        ],
      },
      {
        heading: "What if a charge is incorrect?",
        bullets: [
          "Please contact us first at {email} or {phone}.",
          "You can also dispute it with your bank.",
        ],
      },
    ],
  },
  "zh-Hans": {
    title: "爽约保证金",
    intro:
      "预约见面时，卖家可以要求一笔小额保证金。只有在您未事先告知对方且未赴约时才会扣款。",
    sections: [
      {
        heading: "何时冻结款项",
        bullets: [
          "您的银行卡号由 Stripe 处理，PopOut 不会保存该卡号。",
          "见面前 1 天会冻结款项。如果距离见面不足 1 天，则立即冻结。",
          "冻结并非扣款。银行可能会显示为待处理。",
        ],
      },
      {
        heading: "何时扣款",
        bullets: [
          "您未赴约，也没有提前告知卖家。",
          "卖家须在 24 小时内报告。PopOut 团队会查看聊天和到场记录后再作决定。",
          "如果情况不明确，就不会扣款。",
        ],
      },
      {
        heading: "何时解除冻结",
        bullets: [
          "交易正常进行。",
          "任一方在约定的见面时间前取消。",
          "24 小时内没有收到报告，或报告不成立。",
        ],
      },
      {
        heading: "款项去向",
        bullets: [
          "保证金由 Stripe 支付给卖家。PopOut 不抽成。",
          "卖家承担银行卡手续费：1.65% 加 0.30 澳元。",
          "账单上会显示 POPOUT* NO-SHOW BOND。",
        ],
      },
      {
        heading: "认为扣款有误？",
        bullets: [
          "请先联系我们：{email} 或 {phone}。",
          "您也可以向银行提出争议。",
        ],
      },
    ],
  },
  "zh-Hant": {
    title: "爽約保證金",
    intro:
      "預約見面時，賣家可以要求一筆小額保證金。只有在您未事先告知對方且未赴約時才會扣款。",
    sections: [
      {
        heading: "何時圈存款項",
        bullets: [
          "您的卡號由 Stripe 處理，PopOut 不會儲存該卡號。",
          "見面前 1 天會圈存款項。如果距離見面不足 1 天，則立即圈存。",
          "圈存並非扣款。銀行可能會顯示為待處理。",
        ],
      },
      {
        heading: "何時扣款",
        bullets: [
          "您未赴約，也沒有提前告知賣家。",
          "賣家須在 24 小時內通報。PopOut 團隊會查看聊天和到場紀錄後再作決定。",
          "如果情況不明確，就不會扣款。",
        ],
      },
      {
        heading: "何時解除圈存",
        bullets: [
          "交易照常進行。",
          "任一方在約定見面時間前取消。",
          "24 小時內未收到通報，或通報不成立。",
        ],
      },
      {
        heading: "款項去向",
        bullets: [
          "保證金由 Stripe 支付給賣家。PopOut 不抽成。",
          "賣家負擔刷卡手續費：1.65% 加 0.30 澳元。",
          "帳單上會顯示 POPOUT* NO-SHOW BOND。",
        ],
      },
      {
        heading: "認為扣款有誤？",
        bullets: [
          "請先聯絡我們：{email} 或 {phone}。",
          "您也可以向銀行提出爭議。",
        ],
      },
    ],
  },
  ko: {
    title: "노쇼 보증금",
    intro:
      "약속을 잡을 때 판매자가 소액의 보증금을 요청할 수 있습니다. 판매자에게 연락하지 않고 약속에 나오지 않은 경우에만 결제됩니다.",
    sections: [
      {
        heading: "카드에 보증금을 거는 시점",
        bullets: [
          "카드 번호는 결제사 Stripe가 처리하며 PopOut에 저장되지 않습니다.",
          "약속 하루 전에 카드에 보증금을 겁니다. 약속까지 하루가 채 남지 않았다면 수락 즉시 보증금을 겁니다.",
          "보증금을 걸어도 바로 결제되지는 않습니다. 은행 앱에는 ‘대기 중’으로 표시될 수 있습니다.",
        ],
      },
      {
        heading: "보증금이 결제되는 경우",
        bullets: [
          "판매자에게 연락하지 않고 약속에 나오지 않은 경우입니다.",
          "판매자가 24시간 안에 신고하면 PopOut 팀이 채팅과 도착 기록을 확인한 후 결정합니다.",
          "노쇼가 확인되지 않으면 결제되지 않습니다.",
        ],
      },
      {
        heading: "보증금이 자동으로 취소되는 경우",
        bullets: [
          "거래가 정상적으로 완료된 경우입니다.",
          "약속 시간 전에 어느 한쪽이 약속을 취소한 경우입니다.",
          "24시간 안에 신고가 없거나 신고가 받아들여지지 않은 경우입니다.",
        ],
      },
      {
        heading: "보증금을 받는 사람",
        bullets: [
          "Stripe가 판매자에게 보증금을 지급합니다. PopOut은 수수료를 받지 않습니다.",
          "카드 수수료 1.65% + 0.30호주달러는 판매자가 부담합니다.",
          "명세서에는 POPOUT* NO-SHOW BOND로 표시됩니다.",
        ],
      },
      {
        heading: "잘못된 결제에 대한 문의",
        bullets: [
          "먼저 {email} 또는 {phone}로 문의해 주시기 바랍니다.",
          "은행에 이의를 제기할 수도 있습니다.",
        ],
      },
    ],
  },
  ja: {
    title: "無断欠席の保証金",
    intro:
      "待ち合わせの予約時に、出品者が少額の保証金を求める場合があります。連絡せずに待ち合わせに来なかった場合に限り請求されます。",
    sections: [
      {
        heading: "カードの利用枠が確保されるとき",
        bullets: [
          "カード番号はStripeが処理し、PopOutには保存されません。",
          "待ち合わせの1日前に利用枠を確保します。待ち合わせまで1日を切っている場合は、すぐに確保します。",
          "利用枠の確保は請求ではありません。銀行では保留中と表示されることがあります。",
        ],
      },
      {
        heading: "請求されるとき",
        bullets: [
          "出品者に連絡せず、待ち合わせに来なかった場合です。",
          "出品者が24時間以内に報告し、PopOutチームがチャットと到着記録を確認して判断します。",
          "状況が明確でない場合は請求されません。",
        ],
      },
      {
        heading: "利用枠が解放されるとき",
        bullets: [
          "取引が完了した場合です。",
          "どちらかが待ち合わせ時刻より前にキャンセルした場合です。",
          "24時間以内に報告がない場合、または報告が認められなかった場合です。",
        ],
      },
      {
        heading: "保証金の支払先",
        bullets: [
          "保証金はStripeから出品者に支払われます。PopOutは手数料を取りません。",
          "カード手数料（1.65%＋0.30豪ドル）は出品者が負担します。",
          "明細には「POPOUT* NO-SHOW BOND」と表示されます。",
        ],
      },
      {
        heading: "請求に心当たりがありませんか？",
        bullets: [
          "まずは{email}または{phone}までご連絡ください。",
          "銀行に異議を申し立てることもできます。",
        ],
      },
    ],
  },
  vi: {
    title: "Tiền cọc giữ hẹn",
    intro:
      "Khi quý vị hẹn gặp, người bán có thể yêu cầu một khoản cọc nhỏ. Quý vị chỉ bị trừ tiền nếu không đến mà không báo trước.",
    sections: [
      {
        heading: "Khi nào thẻ bị tạm giữ tiền",
        bullets: [
          "Stripe xử lý số thẻ của quý vị. PopOut không lưu số thẻ này.",
          "Khoản tiền được tạm giữ trước buổi hẹn 1 ngày, hoặc ngay lập tức nếu còn chưa đầy 1 ngày.",
          "Tạm giữ không phải là trừ tiền. Ngân hàng có thể hiển thị giao dịch đang chờ xử lý.",
        ],
      },
      {
        heading: "Khi nào quý vị bị trừ tiền",
        bullets: [
          "Quý vị không đến và không báo cho người bán.",
          "Người bán báo trong vòng 24 giờ. Đội ngũ PopOut xem nội dung trò chuyện và thông tin ghi nhận lúc đến trước khi quyết định.",
          "Nếu sự việc chưa rõ, quý vị sẽ không bị trừ tiền.",
        ],
      },
      {
        heading: "Khi nào khoản tạm giữ được giải tỏa",
        bullets: [
          "Giao dịch diễn ra như đã hẹn.",
          "Một trong hai người hủy trước giờ hẹn.",
          "Không có báo cáo trong vòng 24 giờ, hoặc báo cáo không được chấp nhận.",
        ],
      },
      {
        heading: "Ai nhận tiền",
        bullets: [
          "Stripe chuyển tiền cọc cho người bán. PopOut không thu hoa hồng.",
          "Người bán chịu phí thẻ là 1,65% cộng 0,30 đô la Úc.",
          "Sao kê của quý vị sẽ ghi POPOUT* NO-SHOW BOND.",
        ],
      },
      {
        heading: "Quý vị cho rằng mình bị trừ tiền nhầm?",
        bullets: [
          "Vui lòng liên hệ với chúng tôi trước qua {email} hoặc {phone}.",
          "Quý vị cũng có thể khiếu nại với ngân hàng.",
        ],
      },
    ],
  },
  fr: {
    title: "Garantie de rendez-vous",
    intro:
      "À la prise de rendez-vous, le vendeur peut demander une petite garantie. Elle n’est débitée que si vous êtes absent sans avoir prévenu le vendeur.",
    sections: [
      {
        heading: "Quand le montant est bloqué",
        bullets: [
          "Stripe traite votre numéro de carte. PopOut ne le conserve pas.",
          "Le montant est bloqué sur votre carte la veille du rendez-vous, ou immédiatement s’il a lieu dans moins d’un jour.",
          "Ce blocage n’est pas un débit. Votre banque peut l’afficher comme une opération en attente.",
        ],
      },
      {
        heading: "Quand le montant est débité",
        bullets: [
          "Vous ne vous êtes pas présenté et n’avez pas prévenu le vendeur.",
          "Le vendeur le signale dans les 24 heures. L’équipe PopOut examine les messages et les enregistrements d’arrivée avant de décider.",
          "En cas de doute, vous n’êtes pas débité.",
        ],
      },
      {
        heading: "Quand le montant est débloqué",
        bullets: [
          "La transaction a lieu.",
          "L’un de vous annule avant l’heure du rendez-vous.",
          "Aucun signalement n’est fait dans les 24 heures, ou le signalement est rejeté.",
        ],
      },
      {
        heading: "Qui reçoit l’argent",
        bullets: [
          "Stripe verse la garantie au vendeur. PopOut ne prélève aucune commission.",
          "Le vendeur paie les frais de carte, soit 1,65 % + 0,30 $ AU.",
          "Le libellé sur votre relevé est POPOUT* NO-SHOW BOND.",
        ],
      },
      {
        heading: "Que faire en cas de débit incorrect ?",
        bullets: [
          "Contactez-nous d’abord à {email} ou au {phone}.",
          "Vous pouvez aussi le contester auprès de votre banque.",
        ],
      },
    ],
  },
  es: {
    title: "Garantías por inasistencia",
    intro:
      "Al concertar una cita, el vendedor puede pedir una pequeña garantía. Solo se cobra si no acude y no avisa al vendedor.",
    sections: [
      {
        heading: "Cuándo se retiene el importe",
        bullets: [
          "Stripe procesa el número de su tarjeta. PopOut no lo almacena.",
          "El importe se retiene en su tarjeta un día antes de la cita, o de inmediato si falta menos de un día.",
          "Una retención no es un cargo. Su banco puede mostrarla como pendiente.",
        ],
      },
      {
        heading: "Cuándo se cobra",
        bullets: [
          "No acudió a la cita sin avisar al vendedor.",
          "El vendedor lo comunica en un plazo de 24 horas. El equipo de PopOut revisa el chat y los registros de llegada antes de decidir.",
          "Si no está claro qué ocurrió, no se le cobra.",
        ],
      },
      {
        heading: "Cuándo se libera la retención",
        bullets: [
          "La compraventa se lleva a cabo.",
          "Cualquiera de los dos cancela antes de la hora de la cita.",
          "No se recibe ningún aviso en 24 horas o se desestima el aviso.",
        ],
      },
      {
        heading: "Quién recibe el dinero",
        bullets: [
          "Stripe abona la garantía al vendedor. PopOut no se queda con ninguna comisión.",
          "El vendedor paga la comisión de tarjeta del 1,65 % más 0,30 AUD.",
          "En su extracto aparecerá POPOUT* NO-SHOW BOND.",
        ],
      },
      {
        heading: "¿Qué debe hacer si un cargo es incorrecto?",
        bullets: [
          "Primero contacte con nosotros en {email} o en el {phone}.",
          "También puede presentar una reclamación ante su banco.",
        ],
      },
    ],
  },
} satisfies Record<Locale, DepositCopy>;

type DepositCopy = {
  title: string;
  intro: string;
  sections: { heading: string; bullets: string[] }[];
};

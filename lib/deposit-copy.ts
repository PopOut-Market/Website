import type { Locale } from "@/lib/site-i18n";

export const depositCopy = {
  en: {
    title: "No-show bonds",
    intro: "If you do not attend or cancel less than 2 hours before the meetup, the seller is paid if they report it.",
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
          "If you do not attend or cancel less than 2 hours before the meetup, the seller is paid if they report it.",
          "The seller must report by 24 hours after the meetup. If the buyer cancels late in the app and the seller reports a late cancellation, payment is automatic after the undo window.",
          "We review chat and arrival records for other late cancellations and no-shows. A message saying you cannot attend counts as late if sent less than 2 hours before the meetup.",
        ],
      },
      {
        heading: "When it is released",
        bullets: [
          "The hold is released automatically if you complete the trade or cancel at least 2 hours before the meetup.",
          "Cancel at least 2 hours before the meetup to avoid being charged.",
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
    intro: "如果您未赴约或在距见面不足两小时时取消，卖家举报后将收到保证金。",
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
          "如果您未赴约或在距见面不足两小时时取消，卖家举报后将收到保证金。",
          "卖家须在约定时间后24小时内举报。买家在应用内临时取消且卖家举报临时取消，撤销期结束后自动扣款。",
          "其他临时取消和爽约将根据聊天和到达记录审核。在距见面不足两小时时发消息说无法赴约也算临时取消。",
        ],
      },
      {
        heading: "何时解除冻结",
        bullets: [
          "交易完成或至少提前两小时取消，预留款将自动解除。",
          "至少提前两小时取消不会收取保证金。",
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
    intro: "若您未赴約或在距見面不足兩小時時取消，賣家檢舉後將收到保證金。",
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
          "若您未赴約或在距見面不足兩小時時取消，賣家檢舉後將收到保證金。",
          "賣家須在約定時間後24小時內檢舉。買家在應用程式內臨時取消且賣家檢舉臨時取消，撤銷期結束後自動扣款。",
          "其他臨時取消和爽約將根據聊天和抵達紀錄審核。在距見面不足兩小時時傳訊息說無法赴約也算臨時取消。",
        ],
      },
      {
        heading: "何時解除圈存",
        bullets: [
          "交易完成或至少提前兩小時取消，預留款將自動解除。",
          "至少提前兩小時取消不會收取保證金。",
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
    intro: "약속에 나오지 않거나 약속까지 2시간이 안 남았을 때 취소하면, 판매자가 신고한 경우 판매자에게 결제됩니다.",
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
          "약속에 나오지 않거나 약속까지 2시간이 안 남았을 때 취소하면, 판매자가 신고한 경우 판매자에게 결제됩니다.",
          "판매자는 약속 시간부터 24시간 안에 신고해야 합니다. 구매자가 직접 직전에 취소하고 판매자가 직전 취소로 신고하면 별도 심사 없이 결제됩니다.",
          "그 밖의 노쇼·직전 취소 신고는 채팅과 도착 기록을 검토한 뒤 결정합니다. 약속까지 2시간이 안 남았을 때 채팅으로 불참을 알려도 직전 취소에 해당합니다.",
        ],
      },
      {
        heading: "보증금이 자동으로 취소되는 경우",
        bullets: [
          "거래를 마치거나 약속 2시간 전까지 취소하면 자동으로 취소됩니다.",
          "약속 2시간 전까지 취소하면 보증금은 결제되지 않습니다.",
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
    intro: "欠席または待ち合わせまで2時間を切ってからキャンセルした場合、売り手が報告すると保証金が支払われます。",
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
          "欠席または待ち合わせまで2時間を切ってからキャンセルした場合、売り手が報告すると保証金が支払われます。",
          "売り手の報告期限は予定時刻の24時間後です。買い手がアプリで直前にキャンセルし、売り手が直前キャンセルを報告すると、取り消し期間後に自動で請求されます。",
          "その他の直前キャンセルや欠席はチャットと到着記録で審査します。待ち合わせまで2時間を切ってから行けないと伝えた場合も直前キャンセルです。",
        ],
      },
      {
        heading: "利用枠が解放されるとき",
        bullets: [
          "取引が完了した場合や待ち合わせの2時間前までにキャンセルした場合、保留は自動で解除されます。",
          "待ち合わせの2時間前までにキャンセルすれば保証金は請求されません。",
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
    intro: "Nếu quý vị không đến hoặc hủy khi còn chưa đầy hai giờ nữa đến giờ hẹn, người bán sẽ nhận tiền khi báo cáo.",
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
          "Nếu quý vị không đến hoặc hủy khi còn chưa đầy hai giờ nữa đến giờ hẹn, người bán sẽ nhận tiền khi báo cáo.",
          "Người bán phải báo cáo chậm nhất 24 giờ sau giờ hẹn. Nếu người mua hủy muộn trong ứng dụng và người bán báo hủy muộn, tiền sẽ tự động được thu sau thời gian hoàn tác.",
          "Các trường hợp khác được xét dựa trên tin nhắn và lịch sử đến nơi. Nhắn không thể đến khi còn chưa đầy hai giờ nữa đến giờ hẹn cũng là hủy muộn.",
        ],
      },
      {
        heading: "Khi nào khoản tạm giữ được giải tỏa",
        bullets: [
          "Khoản tạm giữ tự động được giải tỏa khi giao dịch hoàn tất hoặc quý vị hủy trước giờ hẹn ít nhất hai giờ.",
          "Hủy trước giờ hẹn ít nhất hai giờ để không bị thu tiền bảo đảm.",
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
    intro: "En cas d’absence ou d’annulation moins de deux heures avant le rendez-vous, le vendeur reçoit la garantie s’il le signale.",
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
          "En cas d’absence ou d’annulation moins de deux heures avant le rendez-vous, le vendeur reçoit la garantie s’il le signale.",
          "Le vendeur a jusqu’à 24 heures après le rendez-vous pour le signaler. Si l’acheteur annule tardivement dans l’application et que le vendeur signale cette annulation, le débit est automatique après le délai d’annulation du signalement.",
          "Les autres cas sont examinés à partir des messages et des arrivées. Prévenir par message moins de deux heures avant le rendez-vous compte aussi comme une annulation tardive.",
        ],
      },
      {
        heading: "Quand le montant est débloqué",
        bullets: [
          "La somme est libérée automatiquement si la vente aboutit ou si vous annulez au moins deux heures à l’avance.",
          "Annulez au moins deux heures à l’avance pour éviter tout débit.",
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
    intro: "Si no acude o cancela menos de dos horas antes de la cita, el vendedor recibe la garantía si lo comunica.",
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
          "Si no acude o cancela menos de dos horas antes de la cita, el vendedor recibe la garantía si lo comunica.",
          "El vendedor puede comunicarlo hasta 24 horas después de la cita. Si el comprador cancela tarde en la aplicación y el vendedor comunica la cancelación tardía, el cobro es automático al finalizar el plazo para deshacer.",
          "En los demás casos se revisan el chat y las llegadas. Avisar por mensaje menos de dos horas antes de la cita también cuenta como cancelación tardía.",
        ],
      },
      {
        heading: "Cuándo se libera la retención",
        bullets: [
          "La retención se libera automáticamente si se completa la venta o cancela con al menos dos horas de antelación.",
          "Cancele con al menos dos horas de antelación para evitar el cobro.",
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

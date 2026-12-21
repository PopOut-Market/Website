import type { Locale } from "@/lib/site-i18n";

export const depositCopy = {
  en: {
    title: "No-show bonds",
    intro: "Sellers can request a fixed A$5 no-show bond for any item, including free giveaways.",
    sections: [
      {
        heading: "When the bond is placed on your card",
        bullets: [
          "Stripe processes your card number. PopOut does not store it.",
          "A temporary hold may appear 24 hours before your meetup, or when you accept if it’s sooner. With your consent, Stripe can save your card for a single A$5 charge after review.",
          "A hold is not a charge. Your bank may show it as pending.",
        ],
      },
      {
        heading: "When it is charged",
        bullets: [
          "If the seller reports a late cancellation or no-show, our team reviews it. We charge the bond only if we confirm the buyer was responsible.",
          "The seller must report before 24 hours have passed since the meetup. A report alone never triggers payment.",
          "We check who tapped cancel, who first mentioned cancelling in chat and when, and both parties’ arrival records.",
        ],
      },
      {
        heading: "When it is released",
        bullets: [
          "The hold is released automatically if you complete the trade or cancel at least 2 hours before the meetup.",
          "We also release the full hold if you inspect the item but don’t buy it, the seller causes the cancellation, evidence is insufficient or the reporting or review deadline passes without a decision.",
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
    intro: "无论物品价格多少，包括免费赠送的物品，卖家都可以要求预留固定的 A$5 见面保证金。",
    sections: [
      {
        heading: "何时冻结款项",
        bullets: [
          "您的银行卡号由 Stripe 处理，PopOut 不会保存该卡号。",
          "见面前 24 小时，或在不足 24 小时的情况下接受邀约时，银行卡可能会有一笔预授权。经您同意，Stripe 可保存您的银行卡信息，以便审核后一次性收取 A$5。",
          "冻结并非扣款。银行可能会显示为待处理。",
        ],
      },
      {
        heading: "何时扣款",
        bullets: [
          "卖家举报临时取消或爽约后，平台人员会审核。仅在确认买家有责任时才会扣款。",
          "卖家须在约定时间后 24 小时届满前举报。举报不会自动扣款。",
          "我们会核对谁点击了取消、谁先在聊天中提出取消及其时间，以及双方的到达记录。",
        ],
      },
      {
        heading: "何时解除冻结",
        bullets: [
          "交易完成或至少提前两小时取消，预留款将自动解除。",
          "见面验货后未购买、因卖家原因未成交、证据不足或举报或审核超时，均会全额解除冻结。",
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
        bullets: ["请先联系我们：{email} 或 {phone}。", "您也可以向银行提出争议。"],
      },
    ],
  },
  "zh-Hant": {
    title: "爽約保證金",
    intro: "無論物品價格多少，包括免費贈送的物品，賣家都可以要求預留固定的 A$5 見面保證金。",
    sections: [
      {
        heading: "何時圈存款項",
        bullets: [
          "您的卡號由 Stripe 處理，PopOut 不會儲存該卡號。",
          "見面前 24 小時，或在不足 24 小時的情況下接受邀約時，卡片可能會有一筆預授權。經您同意，Stripe 可儲存您的卡片資訊，以便審核後一次收取 A$5。",
          "圈存並非扣款。銀行可能會顯示為待處理。",
        ],
      },
      {
        heading: "何時扣款",
        bullets: [
          "賣家檢舉臨時取消或爽約後，平台人員會審核。僅在確認買家有責任時才會扣款。",
          "賣家須在約定時間後 24 小時屆滿前檢舉。檢舉不會自動扣款。",
          "我們會核對誰按下取消、誰先在聊天中提出取消及其時間，以及雙方的抵達紀錄。",
        ],
      },
      {
        heading: "何時解除圈存",
        bullets: [
          "交易完成或至少提前兩小時取消，預留款將自動解除。",
          "見面驗貨後未購買、因賣家原因未成交、證據不足、檢舉或審核逾時，均會全額解除預授權。",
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
        bullets: ["請先聯絡我們：{email} 或 {phone}。", "您也可以向銀行提出爭議。"],
      },
    ],
  },
  ko: {
    title: "노쇼 보증금",
    intro:
      "판매자는 무료 나눔을 포함한 모든 중고거래 약속에 A$5의 노쇼 보증금을 요청할 수 있습니다.",
    sections: [
      {
        heading: "카드에 보증금을 거는 시점",
        bullets: [
          "카드 번호는 결제사 Stripe가 처리하며 PopOut에 저장되지 않습니다.",
          "약속 24시간 전이나 약속까지 24시간이 남지 않은 경우 수락 시 카드에 A$5가 임시로 잡힐 수 있습니다. 동의하시면 Stripe에 카드를 저장하고 심사 결과에 따라 A$5를 한 번 청구할 수 있습니다.",
          "보증금을 걸어도 바로 결제되지는 않습니다. 은행 앱에는 ‘대기 중’으로 표시될 수 있습니다.",
        ],
      },
      {
        heading: "보증금이 결제되는 경우",
        bullets: [
          "직전 취소나 노쇼를 판매자가 신고하면 운영자가 심사합니다. 구매자 책임이 확인돼야 보증금이 결제됩니다.",
          "판매자는 약속 시각부터 24시간이 지나기 전에 신고해야 합니다. 신고만으로 결제되지 않습니다.",
          "누가 취소 버튼을 눌렀는지와 함께 채팅에서 먼저 취소를 알린 사람과 시각, 양측 도착 기록을 검토합니다.",
        ],
      },
      {
        heading: "보증금이 자동으로 취소되는 경우",
        bullets: [
          "거래를 마치거나 약속 2시간 전까지 취소하면 자동으로 취소됩니다.",
          "만나서 물건을 확인한 뒤 구매하지 않거나 판매자 사정으로 무산된 경우, 증거가 부족하거나 신고 또는 심사 기한이 지난 경우에도 전액 해제됩니다.",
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
      "無料で譲る場合も含め、出品者は商品の価格にかかわらず一律A$5の保証金を求めることができます。",
    sections: [
      {
        heading: "カードの利用枠が確保されるとき",
        bullets: [
          "カード番号はStripeが処理し、PopOutには保存されません。",
          "待ち合わせの24時間前、または残り24時間以内に承諾した時点で、カードの利用枠を一時的に確保する場合があります。同意いただくと、Stripeにカード情報を保存し、審査結果に応じてA$5を1回限り請求することがあります。",
          "利用枠の確保は請求ではありません。銀行では保留中と表示されることがあります。",
        ],
      },
      {
        heading: "請求されるとき",
        bullets: [
          "直前のキャンセルや無断欠席を販売者が報告すると、運営が審査し、購入者の責任が確認された場合のみ保証金を請求します。",
          "販売者は約束の時刻から24時間が経過する前に報告してください。報告だけでは請求されません。",
          "キャンセル操作をした人、チャットで最初にキャンセルを伝えた人と時刻、双方の到着記録を確認します。",
        ],
      },
      {
        heading: "利用枠が解放されるとき",
        bullets: [
          "取引が完了した場合や待ち合わせの2時間前までにキャンセルした場合、保留は自動で解除されます。",
          "対面で品物を確認して購入しない場合、販売者都合の場合、証拠不足の場合、報告・審査期限を過ぎた場合も全額解除します。",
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
      "Người bán có thể yêu cầu khoản đặt cọc cố định 5 AUD cho mọi cuộc hẹn, kể cả khi tặng đồ miễn phí.",
    sections: [
      {
        heading: "Khi nào thẻ bị tạm giữ tiền",
        bullets: [
          "Stripe xử lý số thẻ của quý vị. PopOut không lưu số thẻ này.",
          "Thẻ có thể bị tạm giữ tiền 24 giờ trước buổi hẹn hoặc ngay khi bạn đồng ý nếu còn ít hơn 24 giờ. Khi bạn đồng ý, Stripe có thể lưu thẻ để thu A$5 một lần sau khi xét duyệt.",
          "Tạm giữ không phải là trừ tiền. Ngân hàng có thể hiển thị giao dịch đang chờ xử lý.",
        ],
      },
      {
        heading: "Khi nào quý vị bị trừ tiền",
        bullets: [
          "Nhân viên xem xét báo cáo của người bán về việc hủy sát giờ hoặc không đến. Chỉ thu tiền cọc khi xác nhận lỗi thuộc về người mua.",
          "Người bán phải báo trước khi hết 24 giờ kể từ giờ hẹn. Báo cáo không tự động dẫn đến việc thu tiền.",
          "Chúng tôi xem ai bấm hủy, ai báo hủy trước trong cuộc trò chuyện và lúc nào, cùng hồ sơ đến điểm hẹn của cả hai bên.",
        ],
      },
      {
        heading: "Khi nào khoản tạm giữ được giải tỏa",
        bullets: [
          "Khoản tạm giữ tự động được giải tỏa khi giao dịch hoàn tất hoặc quý vị hủy trước giờ hẹn ít nhất hai giờ.",
          "Toàn bộ tiền tạm giữ cũng được giải tỏa nếu bạn gặp và xem hàng nhưng không mua, do lỗi người bán, không đủ bằng chứng hoặc quá hạn báo cáo hay xét duyệt.",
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
      "Le vendeur peut demander une garantie fixe de 5 A$ pour tout rendez-vous, même si l’article est gratuit.",
    sections: [
      {
        heading: "Quand le montant est bloqué",
        bullets: [
          "Stripe traite votre numéro de carte. PopOut ne le conserve pas.",
          "Une empreinte bancaire peut être prise 24 h avant le rendez-vous ou dès votre accord s’il reste moins de 24 h. Avec votre accord, Stripe peut enregistrer votre carte pour un débit unique de 5 AUD après examen.",
          "Ce blocage n’est pas un débit. Votre banque peut l’afficher comme une opération en attente.",
        ],
      },
      {
        heading: "Quand le montant est débité",
        bullets: [
          "Notre équipe examine toute annulation tardive ou absence signalée par le vendeur. La garantie est débitée uniquement si la responsabilité de l’acheteur est confirmée.",
          "Le vendeur doit faire le signalement avant la fin des 24 h suivant le rendez-vous. Aucun débit automatique.",
          "Nous vérifions qui a annulé dans l’application, qui a annoncé l’annulation en premier dans le chat et à quelle heure, ainsi que les arrivées des deux parties.",
        ],
      },
      {
        heading: "Quand le montant est débloqué",
        bullets: [
          "La somme est libérée automatiquement si la vente aboutit ou si vous annulez au moins deux heures à l’avance.",
          "La somme est aussi libérée en totalité en cas de refus après inspection sur place, d’annulation imputable au vendeur, de preuves insuffisantes ou de dépassement du délai de signalement ou d’examen.",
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
      "El vendedor puede pedir una garantía fija de 5 AUD para cualquier artículo, incluso si se regala.",
    sections: [
      {
        heading: "Cuándo se retiene el importe",
        bullets: [
          "Stripe procesa el número de su tarjeta. PopOut no lo almacena.",
          "Puede haber una retención 24 horas antes de la cita o al aceptarla si faltan menos de 24 horas. Con su consentimiento, Stripe puede guardar su tarjeta para un único cargo de 5 AUD tras la revisión.",
          "Una retención no es un cargo. Su banco puede mostrarla como pendiente.",
        ],
      },
      {
        heading: "Cuándo se cobra",
        bullets: [
          "Nuestro equipo revisa las cancelaciones tardías y ausencias que comunica el vendedor. Solo se cobra si se confirma la responsabilidad del comprador.",
          "El vendedor debe informar antes de que pasen 24 horas desde la cita. El aviso no genera un cobro automático.",
          "Revisamos quién pulsó cancelar, quién avisó primero por chat y cuándo, y los registros de llegada de ambas partes.",
        ],
      },
      {
        heading: "Cuándo se libera la retención",
        bullets: [
          "La retención se libera automáticamente si se completa la venta o cancela con al menos dos horas de antelación.",
          "También liberamos toda la retención si no compra tras inspeccionar el artículo en persona, si el vendedor es responsable, si faltan pruebas o si vence el plazo de aviso o revisión.",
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

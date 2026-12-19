import type { Locale } from "@/lib/site-i18n";

/** Card labels and the area-specific empty state for the rentals feed. */
export type HousingCardCopy = {
  /** app: housing_per_week */
  perWeek: string;
  taken: string;
  sharePlan: string;
  housePlan: string;
  bedCount: string;
  bathCount: string;
  carCount: string;
  /** Site-only: labels a share room’s couple rent ("$400 / week · couple $500"). */
  couple: string;
  /** app: housing_feed_available_now */
  availableNow: string;
  /** app: housing_feed_from */
  from: string;
  /** app: housing_studio */
  studio: string;
  /** app: housing_summary_no_car */
  summaryNoCar: string;
  /** app: housing_feed_bills_included */
  billsIncluded: string;
  /** app: housing_title_private_room */
  titlePrivateRoom: string;
  /** app: housing_title_shared_room */
  titleSharedRoom: string;
  /** app: housing_feed_mixed_rooms */
  mixedRooms: string;
  /** app: common_no_photos */
  noPhotos: string;
  emptyTitle: string;
  /** app: relative_time_just_now */
  agoJustNow: string;
  /** app: relative_time_one_minute_ago */
  agoOneMinuteAgo: string;
  /** app: relative_time_minutes_ago */
  agoMinutesAgo: string;
  /** app: relative_time_one_hour_ago */
  agoOneHourAgo: string;
  /** app: relative_time_hours_ago */
  agoHoursAgo: string;
  /** app: relative_time_yesterday */
  agoYesterday: string;
  /** app: relative_time_days_ago */
  agoDaysAgo: string;
  /** app: relative_time_one_week_ago */
  agoOneWeekAgo: string;
  /** app: relative_time_weeks_ago */
  agoWeeksAgo: string;
  /** app: relative_time_one_month_ago */
  agoOneMonthAgo: string;
  /** app: relative_time_months_ago */
  agoMonthsAgo: string;
};

export const housingCardCopy: Record<Locale, HousingCardCopy> = {
  en: {
    taken: "Taken",
    sharePlan: "Floor plan: {offered} of {total} rooms on offer",
    housePlan: "House map",
    bedCount: "Bedrooms",
    bathCount: "Bathrooms",
    carCount: "Carparks",
    perWeek: "/ week",
    couple: "couple",
    availableNow: "Available now",
    from: "From {date}",
    studio: "Studio",
    summaryNoCar: "No carpark",
    billsIncluded: "Bills incl.",
    titlePrivateRoom: "Private room",
    titleSharedRoom: "Shared room",
    mixedRooms: "Private & shared rooms",
    noPhotos: "No photos",
    emptyTitle: "No rentals in {area} yet",
    agoJustNow: "just now",
    agoOneMinuteAgo: "1 minute ago",
    agoMinutesAgo: "{value} minutes ago",
    agoOneHourAgo: "1 hour ago",
    agoHoursAgo: "{value} hours ago",
    agoYesterday: "yesterday",
    agoDaysAgo: "{value} days ago",
    agoOneWeekAgo: "1 week ago",
    agoWeeksAgo: "{value} weeks ago",
    agoOneMonthAgo: "1 month ago",
    agoMonthsAgo: "{value} months ago",
  },
  "zh-Hans": {
    taken: "已租出",
    sharePlan: "户型图：{total}个房间中有{offered}个可租",
    housePlan: "房屋布局",
    bedCount: "卧室",
    bathCount: "浴室",
    carCount: "停车位",
    perWeek: "/ 周",
    couple: "情侣",
    availableNow: "可立即入住",
    from: "{date}起",
    studio: "单间",
    summaryNoCar: "无车位",
    billsIncluded: "含账单",
    titlePrivateRoom: "独立房间",
    titleSharedRoom: "合住房间",
    mixedRooms: "独立房间和合住房间",
    noPhotos: "暂无照片",
    emptyTitle: "{area}暂时还没有租房信息",
    agoJustNow: "刚刚",
    agoOneMinuteAgo: "1分钟前",
    agoMinutesAgo: "{value}分钟前",
    agoOneHourAgo: "1小时前",
    agoHoursAgo: "{value}小时前",
    agoYesterday: "昨天",
    agoDaysAgo: "{value}天前",
    agoOneWeekAgo: "1周前",
    agoWeeksAgo: "{value}周前",
    agoOneMonthAgo: "1个月前",
    agoMonthsAgo: "{value}个月前",
  },
  "zh-Hant": {
    taken: "已租出",
    sharePlan: "格局圖：{total}個房間中有{offered}個可租",
    housePlan: "房屋佈局",
    bedCount: "臥室",
    bathCount: "浴室",
    carCount: "停車位",
    perWeek: "/ 週",
    couple: "情侶",
    availableNow: "可立即入住",
    from: "{date}起",
    studio: "套房",
    summaryNoCar: "無車位",
    billsIncluded: "含帳單",
    titlePrivateRoom: "獨立房間",
    titleSharedRoom: "合住房間",
    mixedRooms: "獨立房間和合住房間",
    noPhotos: "暫無照片",
    emptyTitle: "{area}暫時還沒有租屋資訊",
    agoJustNow: "剛剛",
    agoOneMinuteAgo: "1分鐘前",
    agoMinutesAgo: "{value}分鐘前",
    agoOneHourAgo: "1小時前",
    agoHoursAgo: "{value}小時前",
    agoYesterday: "昨天",
    agoDaysAgo: "{value}天前",
    agoOneWeekAgo: "1週前",
    agoWeeksAgo: "{value}週前",
    agoOneMonthAgo: "1個月前",
    agoMonthsAgo: "{value}個月前",
  },
  ko: {
    taken: "계약 완료",
    sharePlan: "평면도: 방 {total}개 중 {offered}개 입주 가능",
    housePlan: "집 구조",
    bedCount: "침실",
    bathCount: "욕실",
    carCount: "주차 공간",
    perWeek: "/ 주",
    couple: "커플",
    availableNow: "바로 입주",
    from: "{date}부터",
    studio: "스튜디오",
    summaryNoCar: "주차 공간 없음",
    billsIncluded: "공과금 포함",
    titlePrivateRoom: "개인실 (독방)",
    titleSharedRoom: "공유실 (룸쉐어)",
    mixedRooms: "독실·다인실",
    noPhotos: "사진 없음",
    emptyTitle: "{area}에 아직 쉐어·렌트 매물이 없습니다",
    agoJustNow: "방금 전",
    agoOneMinuteAgo: "1분 전",
    agoMinutesAgo: "{value}분 전",
    agoOneHourAgo: "1시간 전",
    agoHoursAgo: "{value}시간 전",
    agoYesterday: "어제",
    agoDaysAgo: "{value}일 전",
    agoOneWeekAgo: "1주 전",
    agoWeeksAgo: "{value}주 전",
    agoOneMonthAgo: "1개월 전",
    agoMonthsAgo: "{value}개월 전",
  },
  ja: {
    taken: "入居者決定",
    sharePlan: "間取り：{total}部屋中{offered}部屋を募集中",
    housePlan: "住まいの間取りマップ",
    bedCount: "寝室",
    bathCount: "浴室",
    carCount: "駐車台数",
    perWeek: "/ 週",
    couple: "カップル",
    availableNow: "即入居可",
    from: "{date}から",
    studio: "スタジオ",
    summaryNoCar: "駐車場なし",
    billsIncluded: "光熱費込み",
    titlePrivateRoom: "個室",
    titleSharedRoom: "相部屋",
    mixedRooms: "個室・相部屋",
    noPhotos: "写真なし",
    emptyTitle: "{area}にはまだ物件がありません",
    agoJustNow: "たった今",
    agoOneMinuteAgo: "1分前",
    agoMinutesAgo: "{value}分前",
    agoOneHourAgo: "1時間前",
    agoHoursAgo: "{value}時間前",
    agoYesterday: "昨日",
    agoDaysAgo: "{value}日前",
    agoOneWeekAgo: "1週間前",
    agoWeeksAgo: "{value}週間前",
    agoOneMonthAgo: "1ヶ月前",
    agoMonthsAgo: "{value}ヶ月前",
  },
  vi: {
    taken: "Đã cho thuê",
    sharePlan: "Sơ đồ nhà: {offered} trong {total} phòng đang cho thuê",
    housePlan: "Sơ đồ nhà",
    bedCount: "Phòng ngủ",
    bathCount: "Phòng tắm",
    carCount: "Chỗ đỗ xe",
    perWeek: "/ tuần",
    couple: "cặp đôi",
    availableNow: "Dọn vào ngay",
    from: "Từ {date}",
    studio: "Studio",
    summaryNoCar: "Không có chỗ đỗ xe",
    billsIncluded: "Đã gồm hóa đơn",
    titlePrivateRoom: "Phòng riêng",
    titleSharedRoom: "Phòng ở ghép",
    mixedRooms: "Phòng riêng & phòng chung",
    noPhotos: "Chưa có ảnh",
    emptyTitle: "Chưa có tin cho thuê tại {area}",
    agoJustNow: "vừa xong",
    agoOneMinuteAgo: "1 phút trước",
    agoMinutesAgo: "{value} phút trước",
    agoOneHourAgo: "1 giờ trước",
    agoHoursAgo: "{value} giờ trước",
    agoYesterday: "hôm qua",
    agoDaysAgo: "{value} ngày trước",
    agoOneWeekAgo: "1 tuần trước",
    agoWeeksAgo: "{value} tuần trước",
    agoOneMonthAgo: "1 tháng trước",
    agoMonthsAgo: "{value} tháng trước",
  },
  fr: {
    taken: "Loué",
    sharePlan: "Plan : {offered} pièces sur {total} à louer",
    housePlan: "Plan de la maison",
    bedCount: "Chambres",
    bathCount: "Salles de bains",
    carCount: "Places de parking",
    perWeek: "/ semaine",
    couple: "couple",
    availableNow: "Disponible",
    from: "Dès le {date}",
    studio: "Studio",
    summaryNoCar: "Sans parking",
    billsIncluded: "Charges comprises",
    titlePrivateRoom: "Chambre privée",
    titleSharedRoom: "Chambre partagée",
    mixedRooms: "Privées et partagées",
    noPhotos: "Aucune photo",
    emptyTitle: "Pas encore de location à {area}",
    agoJustNow: "à l'instant",
    agoOneMinuteAgo: "il y a 1 minute",
    agoMinutesAgo: "il y a {value} minutes",
    agoOneHourAgo: "il y a 1 heure",
    agoHoursAgo: "il y a {value} heures",
    agoYesterday: "hier",
    agoDaysAgo: "il y a {value} jours",
    agoOneWeekAgo: "il y a 1 semaine",
    agoWeeksAgo: "il y a {value} semaines",
    agoOneMonthAgo: "il y a 1 mois",
    agoMonthsAgo: "il y a {value} mois",
  },
  es: {
    taken: "Alquilado",
    sharePlan: "Plano: {offered} de {total} habitaciones en alquiler",
    housePlan: "Mapa de la casa",
    bedCount: "Dormitorios",
    bathCount: "Baños",
    carCount: "Plazas de aparcamiento",
    perWeek: "/ semana",
    couple: "pareja",
    availableNow: "Disponible ya",
    from: "Desde el {date}",
    studio: "Estudio",
    summaryNoCar: "Sin plaza de aparcamiento",
    billsIncluded: "Gastos incl.",
    titlePrivateRoom: "Habitación privada",
    titleSharedRoom: "Habitación compartida",
    mixedRooms: "Privadas y compartidas",
    noPhotos: "Sin fotos",
    emptyTitle: "Aún no hay alquileres en {area}",
    agoJustNow: "justo ahora",
    agoOneMinuteAgo: "hace 1 minuto",
    agoMinutesAgo: "hace {value} minutos",
    agoOneHourAgo: "hace 1 hora",
    agoHoursAgo: "hace {value} horas",
    agoYesterday: "ayer",
    agoDaysAgo: "hace {value} días",
    agoOneWeekAgo: "hace 1 semana",
    agoWeeksAgo: "hace {value} semanas",
    agoOneMonthAgo: "hace 1 mes",
    agoMonthsAgo: "hace {value} meses",
  },
};

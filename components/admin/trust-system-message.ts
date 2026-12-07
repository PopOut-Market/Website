// From app-v2's SystemMessageRow, including the older multi-item notices stored in chat history.
const systemLabels = new Map<string, string>([
  ["__SYSTEM_ITEM_RESERVED__", "Item reserved"],
  ["__SYSTEM_ITEM_SOLD__", "Item sold"],
  ["__SYSTEM_RESERVATION_LIFTED__", "Reservation lifted"],
  ["__SYSTEM_REVIEW_INVITE__", "Review invite sent"],
  ["__SYSTEM_ITEMS_RESERVED__", "Items reserved"],
  ["__SYSTEM_ITEMS_SOLD__", "Items sold"],
  ["__SYSTEM_RESERVATIONS_LIFTED__", "Reservations lifted"],
  ["__SYSTEM_HOUSING_ROOMS_TAKEN__", "Rooms marked as taken"],
  ["__SYSTEM_CHAT_INTRO__", "Messages are auto-translated"],
  ["__APPOINTMENT_ARRIVED__", "Checked in"],
  ["__APPOINTMENT_GOING__", "Meetup confirmed"],
]);

export function systemMessageLabel(content: string | null) {
  return systemLabels.get(content ?? "") ?? "System message";
}

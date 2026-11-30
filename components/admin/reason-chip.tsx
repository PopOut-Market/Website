// Match app-v2's English evaluation, report and legacy trade-review pickers.
const evaluation: Record<string, string> = {
  late_cancel: "They cancelled at the last minute",
  last_minute_cancel: "They cancelled at the last minute",
  no_show: "They didn’t show up at the meeting place",
  turned_up_late: "They were very late",
  not_as_described: "The condition was different from the description",
  price_changed_at_pickup: "They changed the price at the meetup",
  rude_or_pushy: "They were rude",
  insults: "Insults or abuse",
  threats_harassment: "Threats or harassment",
  sexual_discrimination: "Sexual harassment or discrimination",
  scam_fraud: "Scam",
  no_trade: "The trade just didn’t go through",
  other: "Other",
  faulty_or_damaged: "Faulty or damaged",
  paid_less_than_agreed: "Paid less than agreed",
  wasted_my_time: "Wasted my time",
};
const trade: Record<string, string> = {
  not_as_described: "Not as described",
  price_changed_at_pickup: "Price changed at pickup",
  rude_or_pushy: "Rude or pushy",
  turned_up_late: "Turned up late",
};
const report: Record<string, string> = {
  harassment: "Harassment or abuse",
  no_show: "No-show / ghosting",
  scam_fraud: "Scam or fraud",
};
const post: Record<string, string> = {
  spam: "Spam",
  scam_fraud: "Scam or fraud",
  prohibited_item: "Prohibited item",
  fake_or_misleading: "Misleading or fake listing",
  already_taken: "Already taken but still listed",
  unsafe_or_illegal_housing: "Unsafe or illegal housing",
  discriminatory_or_offensive: "Discriminatory or offensive content",
};
const community: Record<string, string> = {
  ...post,
  harassment: "Harassment or hate",
  sexual_or_inappropriate: "Sexual or inappropriate content",
  fake_or_misleading: "False information",
};
export const seriousReason = (code: string) =>
  ["threats_harassment", "sexual_discrimination", "scam_fraud"].includes(code);
export function ReasonChip({ code, source = "" }: { code: string; source?: string }) {
  const labels = source.startsWith("review/")
    ? trade
    : source.startsWith("report/") || source === "user"
      ? report
      : source === "Community"
        ? community
        : source === "post"
          ? post
          : {};
  const text = Object.hasOwn(labels, code)
    ? labels[code]
    : Object.hasOwn(evaluation, code)
      ? evaluation[code]
      : code.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());
  return (
    <span
      className={
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold " +
        (seriousReason(code) ? "bg-red-100 text-red-800" : "bg-slate-100 text-slate-700")
      }
    >
      {text}
    </span>
  );
}
export function ReasonChips({ codes, source }: { codes: string[]; source?: string }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {codes.map((code) => (
        <ReasonChip key={code} code={code} source={source} />
      ))}
    </span>
  );
}

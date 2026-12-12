const evaluation: Record<string, string> = {
  late_cancel: "Last-minute cancel",
  last_minute_cancel: "Last-minute cancel",
  no_show: "No-show",
  turned_up_late: "Late",
  not_as_described: "Not as described",
  price_changed_at_pickup: "Price changed",
  rude_or_pushy: "Rude",
  insults: "Insults",
  threats_harassment: "Threats or harassment",
  sexual_discrimination: "Sexual harassment",
  scam_fraud: "Scam",
  trade_dispute: "Trade dispute",
  no_trade: "Trade fell through",
  other: "Other",
  faulty_or_damaged: "Faulty or damaged",
  paid_less_than_agreed: "Paid less",
  wasted_my_time: "Wasted time",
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
export function reasonLabel(code: string, source = "") {
  const labels =
    source.startsWith("report/") || source === "user"
      ? report
      : source === "Community"
        ? community
        : source === "post"
          ? post
          : {};
  return Object.hasOwn(labels, code)
    ? labels[code]
    : Object.hasOwn(evaluation, code)
      ? evaluation[code]
      : code.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());
}
export function ReasonChip({ code, source = "" }: { code: string; source?: string }) {
  return (
    <span
      className={
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold " +
        (seriousReason(code) ? "bg-red-100 text-red-800" : "bg-slate-100 text-slate-700")
      }
    >
      {reasonLabel(code, source)}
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

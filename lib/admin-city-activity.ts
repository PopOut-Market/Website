export const cityStates = {
  Melbourne: "VIC",
  Sydney: "NSW",
  Brisbane: "QLD",
  Perth: "WA",
} as const;
export type City = keyof typeof cityStates;
export const cities = Object.keys(cityStates) as City[];
export const metrics = {
  users: "Users",
  secondhand: "Active secondhand",
  share: "Active room listings",
  rent: "Active whole-place listings",
  reports: "Pending reports",
} as const;
export type Metric = keyof typeof metrics;
export type Area = City | "Unassigned";
export type ActivityRow = {
  id: string;
  city: Area;
  metric: Metric;
  label: string;
  suburb: string | null;
  date: string;
  reason?: string;
};

export function cityCounts(rows: ActivityRow[], city: Area | "All cities") {
  const counts = { users: 0, secondhand: 0, share: 0, rent: 0, reports: 0 };
  for (const row of rows) if (city === "All cities" || row.city === city) counts[row.metric]++;
  return counts;
}

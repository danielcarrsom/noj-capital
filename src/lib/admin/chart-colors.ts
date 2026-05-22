/** Role colors for admin analytics pie charts. */
export const ROLE_CHART_COLORS: Record<string, string> = {
  founder: "#4ade80",
  investor: "#3b82f6",
  admin: "#f59e0b",
  user: "#6b7280"
};

export function roleChartColor(name: string): string {
  return ROLE_CHART_COLORS[name.toLowerCase()] ?? "#6b7280";
}

/** Plan tier colors for subscription pie charts. */
export function planChartColor(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("verified")) return "#4ade80";
  if (n.includes("pro")) return "#3b82f6";
  return "#6b7280";
}

export const PIE_CHART_MARGIN = { top: 10, right: 10, bottom: 10, left: 10 } as const;

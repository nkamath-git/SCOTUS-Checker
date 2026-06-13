export const SCDB_DIRECTION: Record<number, "Conservative" | "Liberal" | "Unspecifiable"> = {
  1: "Conservative",
  2: "Liberal",
  3: "Unspecifiable",
};

export const OPINION_TYPE_LABELS: Record<string, string> = {
  lead: "Majority Opinion",
  combined: "Opinion of the Court",
  concurrence: "Concurring Opinion",
  dissent: "Dissenting Opinion",
  other: "Opinion",
};

import type { Severity } from "../../lib/schemas";
import type { PrototypeAlert } from "./prototype-data";

// Shared types and rules for the prototype UI. State lives in memory only: a reload resets it.

export type Choice = "accept" | "modify" | "reject";

// What the analyst has set for an alert that is still open.
export type Draft = { choice: Choice | null; custom: string; ticked: boolean };

// What the analyst applied. The record shown after Apply.
export type Decision = { choice: Choice; custom: string; ticked: boolean; decidedAt: string };

export type ChoiceItem = { id: Choice; label: string };

export const CHOICES: ChoiceItem[] = [
  { id: "accept", label: "Accept" },
  { id: "reject", label: "Reject" },
  { id: "modify", label: "Modify" },
];

export type SortKey = "severity" | "newest" | "oldest";
export type SortItem = { id: SortKey; label: string };

export const SORTS: SortItem[] = [
  { id: "severity", label: "Severity" },
  { id: "newest", label: "Newest first" },
  { id: "oldest", label: "Oldest first" },
];

const SEVERITY_RANK: Record<Severity, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

// Severity = highest first, then oldest first. Alerts with no recorded response go last.
export function sortAlerts(alerts: PrototypeAlert[], sort: SortKey): PrototypeAlert[] {
  const byTime = (a: PrototypeAlert, b: PrototypeAlert) => a.timestamp.localeCompare(b.timestamp);
  const rank = (a: PrototypeAlert) => (a.result ? SEVERITY_RANK[a.result.severity] : 4);
  const sorted = [...alerts];
  if (sort === "newest") return sorted.sort((a, b) => byTime(b, a));
  if (sort === "oldest") return sorted.sort(byTime);
  return sorted.sort((a, b) => rank(a) - rank(b) || byTime(a, b));
}

// Captions from concept C v3. They say what happens after Apply.
export const CAPTION: Record<Choice, string> = {
  accept: "Approves the recommended action. The alert moves to Done.",
  modify: "Approves your custom action instead. The alert moves to Done.",
  reject: "No action is approved. The alert moves to Done.",
};

export const RESULT_WORD: Record<Choice, string> = { accept: "Accepted", modify: "Modified", reject: "Rejected" };

// Modify approves the analyst's own action, so it shares the check mark.
export const MARK: Record<Choice, string> = { accept: "✓", modify: "✓", reject: "✗" };

export const SEVERITIES: Severity[] = ["Critical", "High", "Medium", "Low"];

// One Carbon tag type per severity, used in the list, the filter and the detail.
// Carbon tags have no orange or yellow, so the scale runs red, magenta, purple, blue.
export const SEVERITY_TAG: Record<Severity, "red" | "magenta" | "purple" | "blue"> = {
  Critical: "red",
  High: "magenta",
  Medium: "purple",
  Low: "blue",
};

// Result tags. Kept apart from the severity colors.
export const RESULT_TAG: Record<Choice, "green" | "warm-gray"> = {
  accept: "green",
  modify: "green",
  reject: "warm-gray",
};

// "AI ready" = the recorded response triggered no review rule (computed in code, ADR-03).
export const isAiReady = (alert: PrototypeAlert) => alert.result !== null && !alert.result.needs_human_review;

// AI-ready alerts start with Accept chosen. Every other alert starts with no choice.
export const initialDraft = (alert: PrototypeAlert): Draft => ({
  choice: isAiReady(alert) ? "accept" : null,
  custom: "",
  ticked: false,
});

// Apply needs an action and the tick. Modify also needs a custom action.
export const canApply = (draft: Draft) =>
  draft.choice !== null && draft.ticked && (draft.choice !== "modify" || draft.custom.trim() !== "");

export const shortTime = (iso: string) => iso.slice(5, 16).replace("T", " ");

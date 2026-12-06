// Shared rules for the triage screen. HANDOVER authorities:
// - CHOICES/KIND/canApply/initialDraft: HANDOVER §2 (Actions).
// - SEVERITY_TAG: HANDOVER §1 (severity colors) wins over spec.md (research R5).
// - Status/result tags: HANDOVER §1 + §7. Marks are text only (Q2, research R11).
// - Sort: HANDOVER §7 + data-model.md TabState.sort (response-less sorts last).
// - "AI ready" derivation: research R1 — an alert is AI-ready iff a recorded
//   response exists for it.
import type { Alert, Severity, TriageResult } from "@/lib/schemas";

// --- Decision choices (HANDOVER §2) ---

export type Choice = "Accept" | "Reject" | "Modify";

// Dropdown order is fixed: Accept, Reject, Modify (HANDOVER §2).
export const CHOICES: Choice[] = ["Accept", "Reject", "Modify"];

export const CHOICE_CAPTIONS: Record<Choice, string> = {
  Accept: "Approves the recommended action. The alert moves to Done.",
  Reject: "No action is approved. The alert moves to Done.",
  Modify: "Approves your custom action instead. The alert moves to Done.",
};

export type ButtonKind = "primary" | "tertiary" | "danger";

// Kind follows the action. Never set a kind by hand (HANDOVER §2).
export const KIND: Record<Choice, ButtonKind> = {
  Accept: "primary",
  Modify: "tertiary",
  Reject: "danger",
};

// --- Severity tags (HANDOVER §1; HANDOVER wins over spec.md per research R5) ---

export const SEVERITY_TAG: Record<Severity, "red" | "magenta" | "purple" | "blue"> = {
  Critical: "red",
  High: "magenta",
  Medium: "purple",
  Low: "blue",
};

export const SEVERITY_RANK: Record<Severity, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

// --- Status and result tags (HANDOVER §1 + §7) ---

// Queue-row status (HANDOVER §1 + §7): decided rows show the result tag
// instead (RESULT_TAG below); undecided rows show AI readiness.
export type StatusTag = { text: string; tagType: "outline" | "teal" };

export function statusTag(aiReady: boolean): StatusTag {
  if (!aiReady) return { text: "No recorded response", tagType: "outline" };
  return { text: "AI ready", tagType: "teal" };
}

// Detail-header status (HANDOVER §3 header: time, status tag, recorded tag):
// undecided alerts carry "Needs review" (the queue tab name); decided alerts
// carry the result tag instead.

export type DecisionResult = "Accepted" | "Modified" | "Rejected";

export const RESULT_MARK: Record<DecisionResult, string> = {
  Accepted: "✓",
  Modified: "✓",
  Rejected: "✗",
};

export const RESULT_TAG: Record<DecisionResult, "green" | "warm-gray"> = {
  Accepted: "green",
  Modified: "green",
  Rejected: "warm-gray",
};

export function resultForChoice(choice: Choice): DecisionResult {
  if (choice === "Reject") return "Rejected";
  if (choice === "Modify") return "Modified";
  return "Accepted";
}

// --- Draft: the analyst's in-progress decision (data-model.md Draft) ---

export interface Draft {
  choice: Choice | null;
  customText: string;
  ticked: boolean;
}

export function initialDraft(aiReady: boolean): Draft {
  // AI-ready alerts start with Accept chosen; the tick always starts unticked.
  // Alerts with no recorded response start with nothing chosen (HANDOVER §2).
  return { choice: aiReady ? "Accept" : null, customText: "", ticked: false };
}

// Apply gate (HANDOVER §2): an action is chosen and the box is ticked.
// Modify also needs non-empty custom text. A blocked Apply stays disabled;
// no error is invented.
export function canApply(draft: Draft): boolean {
  if (draft.choice === null) return false;
  if (!draft.ticked) return false;
  if (draft.choice === "Modify" && draft.customText.trim().length === 0) return false;
  return true;
}

// --- DecisionRecord: the applied outcome (data-model.md DecisionRecord) ---

export interface DecisionRecord {
  result: DecisionResult;
  actionText: string;
  tickConfirmed: boolean;
  decidedAt: string;
}

export function buildRecord(
  draft: Draft,
  response: TriageResult | null,
  decidedAt: string,
): DecisionRecord | null {
  if (draft.choice === null || !canApply(draft)) return null;
  const result = resultForChoice(draft.choice);
  const actionText =
    draft.choice === "Modify"
      ? draft.customText.trim()
      : draft.choice === "Reject"
        ? "No action approved. The alert moves to Done."
        : (response?.recommended_action.detail ?? "Recommended action approved.");
  return { result, actionText, tickConfirmed: true, decidedAt };
}

// --- Queue view state (data-model.md TabState) ---

export type TriageTab = "needs-review" | "done";
export type SortOrder = "severity" | "newest" | "oldest";

export interface TabState {
  selectedId: string | null;
  tab: TriageTab;
  severityFilter: Severity | null;
  sort: SortOrder;
  decisions: Record<string, DecisionRecord>;
  drafts: Record<string, Draft>;
}

export interface QueueItem {
  alert: Alert;
  response: TriageResult | null;
  failureReason: string | null;
  decided: boolean;
}

export function visibleAlerts(
  items: QueueItem[],
  tab: TriageTab,
  severityFilter: Severity | null,
  sort: SortOrder,
): QueueItem[] {
  const inTab = items.filter((item) =>
    tab === "needs-review" ? !item.decided : item.decided,
  );
  const filtered =
    severityFilter === null
      ? inTab
      : inTab.filter((item) => item.response?.severity === severityFilter);
  // Severity: highest first, then oldest first. Newest/oldest: by time.
  // Alerts with no recorded response sort last in every order (HANDOVER §7).
  const withResponse = filtered.filter((item) => item.response !== null);
  const withoutResponse = filtered.filter((item) => item.response === null);
  const byTime = (dir: 1 | -1) => (a: QueueItem, b: QueueItem) =>
    dir * (a.alert.timestamp < b.alert.timestamp ? -1 : a.alert.timestamp > b.alert.timestamp ? 1 : 0);
  if (sort === "newest") {
    withResponse.sort(byTime(-1));
    withoutResponse.sort(byTime(-1));
  } else if (sort === "oldest") {
    withResponse.sort(byTime(1));
    withoutResponse.sort(byTime(1));
  } else {
    const bySeverity = (a: QueueItem, b: QueueItem) => {
      const rank =
        SEVERITY_RANK[a.response?.severity ?? "Low"] -
        SEVERITY_RANK[b.response?.severity ?? "Low"];
      return rank !== 0 ? rank : byTime(1)(a, b);
    };
    withResponse.sort(bySeverity);
    withoutResponse.sort(byTime(1));
  }
  return [...withResponse, ...withoutResponse];
}


// --- Fake wireframe extras (data/wireframe/c-v3-extras.json, data-model.md) ---
// Read-only, origin-marked [fake]. Only some alerts have entries; the rest
// use the HANDOVER §7 placeholders.

export interface LinkedEntry {
  id: string;
  source: string;
  timestamp: string;
  title: string;
  reason: string;
  fake: boolean;
}

export interface LinkedGroup {
  summary: string;
  alerts: LinkedEntry[];
}

export interface ExtrasText {
  text: string;
  origin: string;
}

export interface ContextItem extends ExtrasText {
  effect: string;
}

export interface DetailEntry {
  count: ExtrasText;
  window: ExtrasText;
  context: ContextItem[];
  other_measures: { text: string; fake: boolean }[];
}

export interface FakeExtras {
  linked: Record<string, LinkedGroup>;
  detail: Record<string, DetailEntry>;
}

export const EMPTY_EXTRAS: FakeExtras = { linked: {}, detail: {} };

// Deterministic UTC display ("2026-11-03 02:14 UTC"). Slicing the ISO string
// avoids locale hydration differences between server and client rendering.
export function formatTime(iso: string): string {
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
}

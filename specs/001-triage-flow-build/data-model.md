# Data Model: Triage Flow Production Build

**Branch**: `001-triage-flow-build` | **Date**: 2026-12-04 | **Spec**: `specs/001-triage-flow-build/spec.md`

Sources: `lib/schemas/` (single source of truth — shapes below summarize, never redefine), `data/alerts/eval-set.json`, `data/fallback/alert-*.json`, `data/wireframe/c-v3-extras.json`. In-memory entities exist only in client state and reset on reload.

## Stored entities (read-only, from repo data)

### Alert (from `lib/schemas/` + `data/alerts/eval-set.json`)

| Field | Type | Source |
|---|---|---|
| `id` | string (`alert-001`…`alert-015`) | alert payload |
| `source` | enum `EDR \| WAF \| Antivirus \| IAM \| Email \| Network` | alert payload |
| `timestamp` | ISO string | alert payload |
| `title` | string | alert payload |
| `raw_payload` | record | alert payload |

Each eval-set case also carries `expected{severity, classification, action_type, needs_human_review, must_cite_fields}` — used for validation, never displayed.

### RecordedResponse (from `data/fallback/alert-*.json`, validated against `TriageResult`)

| Field | Type | Source |
|---|---|---|
| `severity` | enum `Critical \| High \| Medium \| Low` | recorded response |
| `classification` | enum `true_positive \| false_positive \| needs_investigation` | recorded response |
| `confidence` | enum `high \| medium \| low` | recorded response |
| `summary` | string | recorded response |
| `evidence` | array of `{field, value, why}`, min 1 | recorded response |
| `recommended_action` | `{type: isolate_host \| block_ip \| reset_credentials \| escalate \| monitor \| close, detail}` | recorded response |
| `needs_human_review` | bool — computed in code (`review-rules.ts`), never trusted from the model | derived |
| `review_reasons` | string[] | derived |
| `other_measures` | string[] (fake extras where applicable) | fake |
| `meta` | `{provider, model, prompt_version, source: "fallback"}` | recorded response |

All 15 fallbacks present with `meta.source "fallback"` → every alert is AI-ready on current data (research R1). The no-response error state is implemented but unreachable until data changes.

### FakeExtras (from `data/wireframe/c-v3-extras.json`, origin-marked `[fake]`)

- **Linked entries** — only for alerts 001, 003, 010, 011, 012: `{id (9xx, fake), source, timestamp, title, reason, fake: true}`. All other alerts: `"No linked alerts."` (§7 placeholder).
- **Detail entries** — only for alerts 003, 006, 011: `{count{text, origin}, window{text, origin}, context[{effect: raises \| lowers, text, origin}], other_measures[{text, fake}]}`. All other alerts: §7 placeholders (`"No context data for this alert."`, `"None."`, `"None for this alert."`, review reasons `"None"`).
- **Per-alert summary** for the linked section (same 5 alerts); otherwise the linked summary placeholder.

Synthetic-data rule holds throughout: documentation/public IPs, `example.com` domains only.

## In-memory entities (client state only — the plan's deviation choice R2)

### Draft (analyst's in-progress decision, per alert)

| Field | Type | Default |
|---|---|---|
| `choice` | `'Accept' \| 'Reject' \| 'Modify' \| null` | `Accept` if AI-ready, else `null` |
| `customText` | string (Modify only; TextInput hidden otherwise) | `""` |
| `ticked` | boolean ("I reviewed the evidence") | `false` (always starts unticked) |

Dropdown order: Accept, Reject, Modify (`CHOICES`). Captions: Accept "Approves the recommended action. The alert moves to Done." / Modify "Approves your custom action instead. The alert moves to Done." / Reject "No action is approved. The alert moves to Done." Button label names the choice (`Accept`/`Modify`/`Reject`), reads `Apply` only while nothing chosen. Button kind follows `KIND`: Accept primary, Modify tertiary, Reject danger, nothing-chosen primary-disabled. One primary action per view; while the modal is open the modal footer owns it (panel form rendered with `showApply={false}`).

**Apply gate** (`canApply`): choice non-null AND ticked AND (choice ≠ Modify OR customText non-empty). Otherwise the button stays disabled; no error is invented.

### DecisionRecord (applied outcome, replaces the form)

| Field | Type |
|---|---|
| `result` | `'Accepted' \| 'Modified' \| 'Rejected'` + tag (`green` + ✓ for Accepted/Modified, `warm-gray` + ✗ for Rejected) |
| `actionText` | approved recommended action, or custom text (Modify), or rejected-action note |
| `tickConfirmed` | always true (gate required it) + shown confirmation |
| `decidedAt` | display time of Apply |
| `movedMarker` | `"Moved to Done"` shown while the Needs-review tab is open |

No second decision: once a record exists, form and modal footer-apply are replaced by the record.

### TabState (queue view)

```text
{ selectedId: string | null,
  tab: 'needs-review' | 'done',
  severityFilter: Severity | null,
  sort: 'severity' | 'newest' | 'oldest',
  decisions: Record<alertId, DecisionRecord>,
  drafts: Record<alertId, Draft> }
```

- Needs review = alerts without a `DecisionRecord`; Done = alerts with one. Counts shown in tab labels.
- Tab switch clears `severityFilter`, keeps `sort`. Only the active panel renders its list.
- Filter shows per-severity counts inside the active tab, with selected/unselected/clear states + group label. Sort offers Severity / Newest first / Oldest first with the alert count beside it.
- Sort semantics: Severity = highest first, then oldest first; Newest/Oldest by time. Response-less alerts sort last in every order.

## State transitions

```text
needs-review --Apply (gate passes)--> done
  • alert leaves "Needs review" at once, stays selected
  • form replaced by DecisionRecord (+ "Moved to Done" while on Needs-review tab)
  • queue counts update; no transition back (no re-decide in v0)

nothing-selected --select--> case file (5 sections + decision last)
  • "View more" accordion resets to closed on each selection
  • severity filter unaffected by selection; cleared only by tab switch
```

Empty states: nothing selected → Tile prompt; empty list/filter → `"No alerts in this view."`; missing extras parts → §7 placeholders; no recorded response → row `outline` tag + `InlineNotification kind="error"` with reason or `"unknown reason"` (never an invented result).

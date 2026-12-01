import { Accordion, AccordionItem, Button, InlineNotification, Stack, Tag, Tile } from "@carbon/react";
import type { ReactNode } from "react";
import type { TriageResult } from "../../lib/schemas";
import { ActionControls } from "./action-controls";
import type { Origin, PrototypeAlert } from "./prototype-data";
import {
  MARK,
  RESULT_TAG,
  RESULT_WORD,
  SEVERITY_TAG,
  isAiReady,
  shortTime,
  type Decision,
  type Draft,
} from "./triage-state";

// Values that do not come from the alert or a recorded response say where they came from, quietly.
function OriginMark({ origin }: { origin: Origin }) {
  return <span className="proto-helper">{origin === "fake" ? "[fake]" : `(${origin})`}</span>;
}

// A read-only field: label-01 above body-01.
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="proto-label">{label}</p>
      <div className="proto-body">{children}</div>
    </div>
  );
}

// Each section: a divider, a heading, then its content with spacing-03 between items.
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="proto-section">
      <h3 className="proto-heading">{title}</h3>
      <Stack gap={3}>{children}</Stack>
    </section>
  );
}

// One block at the top: severity, title, then time and status tags.
function DetailHeader({ alert, decision }: { alert: PrototypeAlert; decision?: Decision }) {
  const result = alert.result;
  const status = decision ? RESULT_WORD[decision.choice] : isAiReady(alert) ? "AI ready" : "Needs review";
  const statusType = decision ? RESULT_TAG[decision.choice] : isAiReady(alert) ? "teal" : "high-contrast";
  return (
    <header className="proto-detail-header">
      <Stack gap={3}>
        {result && (
          <div>
            <Tag type={SEVERITY_TAG[result.severity]}>{result.severity}</Tag>
          </div>
        )}
        <h2 className="proto-title">
          {alert.id}: {alert.title}
        </h2>
        <div className="proto-inline">
          <span className="proto-label">{shortTime(alert.timestamp)}</span>
          {result && <Tag type={statusType}>{status}</Tag>}
          {result && <Tag type="cool-gray">Recorded response (fallback)</Tag>}
        </div>
      </Stack>
    </header>
  );
}

function AlertDetails({ alert, result }: { alert: PrototypeAlert; result: TriageResult }) {
  return (
    <Section title="Alert details">
      <div className="proto-field-grid">
        <Field label="Source">{alert.source}</Field>
        <Field label="Classification">{result.classification}</Field>
        <Field label="Confidence">{result.confidence}</Field>
      </div>
      <Field label="Summary">{result.summary}</Field>
    </Section>
  );
}

const PREVIEW_FIELDS = 2;

// The preview shows count, source, time and the first evidence fields. View more opens every field
// in place, inside the panel. The panel scrolls when it is longer than the screen.
function WhatHappened({
  alert,
  result,
  expanded,
  onToggle,
}: {
  alert: PrototypeAlert;
  result: TriageResult;
  expanded: boolean;
  onToggle: () => void;
}) {
  const x = alert.extras;
  const rest = result.evidence.length - PREVIEW_FIELDS;
  return (
    <Section title="What happened">
      <p className="proto-body">
        {x ? (
          <>
            {x.count.text} <OriginMark origin={x.count.origin} /> · {alert.source} · {x.window.text}{" "}
            <OriginMark origin={x.window.origin} />
          </>
        ) : (
          <>
            {alert.source} · {shortTime(alert.timestamp)} · event count not available
          </>
        )}
      </p>
      {!expanded && (
        <p className="proto-body">
          {result.evidence
            .slice(0, PREVIEW_FIELDS)
            .map((e) => `${e.field} = ${e.value}`)
            .join(" · ")}
          {rest > 0 && <span className="proto-helper"> · {rest} more</span>}
        </p>
      )}
      <Accordion align="start" size="sm" className="proto-expand">
        <AccordionItem title={expanded ? "Show less" : "View more"} open={expanded} onHeadingClick={onToggle}>
          <Stack gap={5}>
            <Stack gap={3}>
              {result.evidence.map((e) => (
                <Field key={e.field} label={`${e.field} = ${e.value}`}>
                  {e.why}
                </Field>
              ))}
            </Stack>
            <div>
              <h4 className="proto-subheading">All alert fields</h4>
              <Stack gap={3}>
                {alert.payload.map(([k, v]) => (
                  <Field key={k} label={k}>
                    <span className="proto-break">{v}</span>
                  </Field>
                ))}
              </Stack>
            </div>
          </Stack>
        </AccordionItem>
      </Accordion>
    </Section>
  );
}

function Context({ alert }: { alert: PrototypeAlert }) {
  const items = alert.extras?.context;
  return (
    <Section title="Context">
      {!items && <p className="proto-body">No context data for this alert.</p>}
      {items?.length === 0 && <p className="proto-body">None.</p>}
      {items?.map((c) => (
        <Field key={c.text} label={c.effect === "raises" ? "Raises" : "Lowers"}>
          {c.text} <OriginMark origin={c.origin} />
        </Field>
      ))}
    </Section>
  );
}

function LinkedAlerts({ alert, onOpen }: { alert: PrototypeAlert; onOpen: () => void }) {
  const group = alert.linked;
  return (
    <Section title="Linked alerts">
      {group ? (
        <>
          <p className="proto-body">
            {group.alerts.length} linked: {group.summary} <OriginMark origin="fake" />
          </p>
          <p className="proto-body">{group.alerts.map((a) => a.id).join(", ")}</p>
          <div>
            <Button kind="ghost" size="sm" onClick={onOpen}>
              View all
            </Button>
          </div>
        </>
      ) : (
        <p className="proto-body">No linked alerts.</p>
      )}
    </Section>
  );
}

// The record replaces the form after Apply. "Moved to Done" shows while the Needs review tab is open.
export function DecisionRecord({
  result,
  decision,
  moved,
}: {
  result: TriageResult;
  decision: Decision;
  moved: boolean;
}) {
  return (
    <Tile className="proto-record">
      <Stack gap={3}>
        <div className="proto-inline">
          <Tag type={RESULT_TAG[decision.choice]}>
            <span aria-hidden="true">{MARK[decision.choice]}</span> {RESULT_WORD[decision.choice]}
          </Tag>
          {moved && <span className="proto-body">Moved to Done</span>}
        </div>
        <Field label={decision.choice === "reject" ? "Rejected action" : "Approved action"}>
          {decision.choice === "modify" ? decision.custom : result.recommended_action.type}
        </Field>
        {decision.choice === "modify" && (
          <Field label="Recommended action was">{result.recommended_action.type}</Field>
        )}
        <Field label="I reviewed the evidence">{decision.ticked ? "Yes" : "No"}</Field>
        <Field label="Decided">{shortTime(decision.decidedAt)}</Field>
      </Stack>
    </Tile>
  );
}

function Recommendations({
  alert,
  result,
  draft,
  decision,
  moved,
  onDraftChange,
  onApply,
}: {
  alert: PrototypeAlert;
  result: TriageResult;
  draft: Draft;
  decision?: Decision;
  moved: boolean;
  onDraftChange: (draft: Draft) => void;
  onApply: () => void;
}) {
  const measures = alert.extras?.other_measures;
  return (
    <Section title="Recommendations">
      <Field label="Recommended action">{result.recommended_action.type}</Field>
      <p className="proto-body">{result.recommended_action.detail}</p>
      <Field label="Review reasons">
        {result.review_reasons.length ? result.review_reasons.join("; ") : "None"}
      </Field>
      <Field label="Other measures">
        {measures && measures.length > 0 ? (
          <ul className="proto-list-bullets">
            {measures.map((m) => (
              <li key={m.text}>
                {m.text} <OriginMark origin="fake" />
              </li>
            ))}
          </ul>
        ) : (
          "None for this alert."
        )}
      </Field>
      <div className="proto-form-area">
        {decision ? (
          <DecisionRecord result={result} decision={decision} moved={moved} />
        ) : (
          <ActionControls
            idPrefix={`panel-${alert.id}`}
            draft={draft}
            onChange={onDraftChange}
            showApply
            onApply={onApply}
          />
        )}
      </div>
    </Section>
  );
}

export function EmptyDetail() {
  return (
    <Tile className="proto-empty">
      <p className="proto-body">Select an alert to see what happened, the evidence and the recommendation.</p>
    </Tile>
  );
}

export function AlertDetail({
  alert,
  draft,
  decision,
  moved,
  expanded,
  onToggleExpanded,
  onDraftChange,
  onApply,
  onOpenLinked,
}: {
  alert: PrototypeAlert;
  draft: Draft;
  decision?: Decision;
  moved: boolean;
  expanded: boolean;
  onToggleExpanded: () => void;
  onDraftChange: (draft: Draft) => void;
  onApply: () => void;
  onOpenLinked: () => void;
}) {
  const result = alert.result;
  return (
    <article className="proto-detail-content" aria-label={`Alert ${alert.id}`}>
      <DetailHeader alert={alert} decision={decision} />
      {result ? (
        <>
          <AlertDetails alert={alert} result={result} />
          <WhatHappened alert={alert} result={result} expanded={expanded} onToggle={onToggleExpanded} />
          <Context alert={alert} />
          <LinkedAlerts alert={alert} onOpen={onOpenLinked} />
          <Recommendations
            alert={alert}
            result={result}
            draft={draft}
            decision={decision}
            moved={moved}
            onDraftChange={onDraftChange}
            onApply={onApply}
          />
        </>
      ) : (
        // ADR-07: no recorded response means a typed error, never an invented result.
        <InlineNotification
          kind="error"
          lowContrast
          hideCloseButton
          title="No recorded response"
          subtitle={alert.resultError ?? "unknown reason"}
        />
      )}
    </article>
  );
}

"use client";

import { useState } from "react";
import {
  Accordion,
  AccordionItem,
  Button,
  InlineNotification,
  Stack,
  Tag,
  Tile,
} from "@carbon/react";
import type { Alert, TriageResult } from "@/lib/schemas";
import ActionControls from "./action-controls";
import {
  RESULT_MARK,
  RESULT_TAG,
  SEVERITY_TAG,
  formatTime,
  type DecisionRecord,
  type Draft,
  type FakeExtras,
} from "./triage-state";

// Case file (HANDOVER §3): header + five sections in fixed order, then the
// action form or the decision record last. Read-only values use Field (a
// label above body text, HANDOVER §3). Every non-source value carries an
// origin mark in the single triage-origin class (Q1). Missing extras parts
// use the HANDOVER §7 placeholders.
export interface AlertDetailProps {
  alert: Alert | null;
  response: TriageResult | null;
  failureReason: string | null;
  extras: FakeExtras;
  draft: Draft | null;
  record: DecisionRecord | null;
  showMovedMarker: boolean;
  idPrefix: string;
  loadError: string | null;
  onDraftChange: (draft: Draft) => void;
  onApply: () => void;
  onOpenLinked: () => void;
}

function OriginMark({ origin }: { origin: string }) {
  const mark =
    origin === "fake" ? "[fake]" : origin === "payload" ? "(payload)" : "(derived)";
  return <span className="triage-origin">{` ${mark}`}</span>;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="triage-field">
      <span className="triage-label">{label}</span>
      <div className="triage-body">{children}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="triage-section" aria-label={title}>
      <h3 className="triage-heading triage-section__title">{title}</h3>
      {children}
    </section>
  );
}

export default function AlertDetail({
  alert,
  response,
  failureReason,
  extras,
  draft,
  record,
  showMovedMarker,
  idPrefix,
  loadError,
  onDraftChange,
  onApply,
  onOpenLinked,
}: AlertDetailProps) {
  // Reset on each selection via the key set by the parent (triage-app),
  // which remounts this component when the selected alert changes.
  const [viewMoreOpen, setViewMoreOpen] = useState(false);

  if (loadError !== null && alert === null) {
    return (
      <InlineNotification
        kind="error"
        lowContrast
        hideCloseButton
        title="Could not load alerts"
        subtitle={loadError}
      />
    );
  }

  if (alert === null) {
    return (
      <Tile className="triage-empty">
        <p className="triage-body">
          Select an alert to see what happened, the evidence and the recommendation.
        </p>
      </Tile>
    );
  }

  // No recorded response: typed error, never an invented result (HANDOVER §7,
  // research R3). The reason comes from the load failure, else "unknown reason".
  // The decision form offers Reject only: Accept would record "Recommended
  // action approved" with no recommendation existing (HANDOVER §8/ADR-07).
  // Apply reads "Apply" and stays disabled until the analyst picks Reject and
  // ticks the box (quickstart §3.2 blocked case).
  if (response === null) {
    return (
      <article className="triage-detail-content" aria-label={`Case file for ${alert.id}`}>
        <div className="triage-detail-header">
          <h2 className="triage-title">{`${alert.id}: ${alert.title}`}</h2>
          <div className="triage-inline">
            <span className="triage-label">{formatTime(alert.timestamp)}</span>
            <Tag type="outline" size="sm">
              No recorded response
            </Tag>
          </div>
        </div>
        <div className="triage-section">
          <InlineNotification
            kind="error"
            lowContrast
            hideCloseButton
            title="No recorded response"
            subtitle={failureReason ?? "unknown reason"}
          />
        </div>
        <div className="triage-section">
          <div className="triage-form-area">
            {record !== null ? (
              <Tile>
                <Stack gap={3}>
                  <div className="triage-inline">
                    <Tag type={RESULT_TAG[record.result]}>
                      <span aria-hidden="true">{RESULT_MARK[record.result]} </span>
                      {record.result}
                    </Tag>
                    {showMovedMarker && (
                      <span className="triage-body">Moved to Done</span>
                    )}
                  </div>
                  <p className="triage-body">{record.actionText}</p>
                  <p className="triage-helper">
                    {`Evidence reviewed on ${formatTime(record.decidedAt)}`}
                  </p>
                </Stack>
              </Tile>
            ) : (
              draft !== null && (
                <ActionControls
                  idPrefix={idPrefix}
                  draft={draft}
                  onDraftChange={onDraftChange}
                  onApply={onApply}
                  choices={["Reject"]}
                />
              )
            )}
          </div>
        </div>
      </article>
    );
  }

  const detail = extras.detail[alert.id];
  const linked = extras.linked[alert.id];
  const evidence = response.evidence;
  const firstEvidence = evidence.slice(0, 2);
  const restEvidence = evidence.slice(2);
  const payloadEntries = Object.entries(alert.raw_payload);

  return (
    <article className="triage-detail-content" aria-label={`Case file for ${alert.id}`}>
      <div className="triage-detail-header">
        <Tag type={SEVERITY_TAG[response.severity]}>{response.severity}</Tag>
        <h2 className="triage-title">{`${alert.id}: ${alert.title}`}</h2>
        <div className="triage-inline">
          <span className="triage-label">{formatTime(alert.timestamp)}</span>
          {record !== null ? (
            <Tag type={RESULT_TAG[record.result]}>
              <span aria-hidden="true">{RESULT_MARK[record.result]} </span>
              {record.result}
            </Tag>
          ) : (
            <Tag type="high-contrast">Needs review</Tag>
          )}
          <Tag type="cool-gray">Recorded response (fallback)</Tag>
        </div>
      </div>

      <Section title="Alert details">
        <Stack gap={3}>
          <div className="triage-field-grid">
            <Field label="Source">{alert.source}</Field>
            <Field label="Classification">{response.classification}</Field>
            <Field label="Confidence">{response.confidence}</Field>
          </div>
          <Field label="Summary">{response.summary}</Field>
        </Stack>
      </Section>

      <Section title="What happened">
        <Stack gap={3}>
          <div className="triage-body">
            {detail ? (
              <>
                {detail.count.text}
                <OriginMark origin={detail.count.origin} />
              </>
            ) : (
              "None."
            )}
          </div>
          <div className="triage-body">
            {detail ? (
              <>
                {`${alert.source}, ${detail.window.text}`}
                <OriginMark origin={detail.window.origin} />
              </>
            ) : (
              "None."
            )}
          </div>
          {firstEvidence.map((item) => (
            <Field key={item.field} label={item.field}>
              {`${item.value} — ${item.why}`}
            </Field>
          ))}
          <Accordion align="start" size="sm">
            <AccordionItem
              title={viewMoreOpen ? "Show less" : "View more"}
              open={viewMoreOpen}
              onHeadingClick={() => setViewMoreOpen((open) => !open)}
            >
              <Stack gap={5}>
                <div>
                  <h4 className="triage-subheading">More evidence</h4>
                  <Stack gap={3}>
                    {restEvidence.length === 0 ? (
                      <p className="triage-body">None.</p>
                    ) : (
                      restEvidence.map((item) => (
                        <Field key={item.field} label={item.field}>
                          {`${item.value} — ${item.why}`}
                        </Field>
                      ))
                    )}
                  </Stack>
                </div>
                <div>
                  <h4 className="triage-subheading">All alert fields</h4>
                  <Stack gap={3}>
                    {payloadEntries.map(([key, value]) => (
                      <Field key={key} label={key}>
                        {String(value)}
                        <OriginMark origin="payload" />
                      </Field>
                    ))}
                  </Stack>
                </div>
              </Stack>
            </AccordionItem>
          </Accordion>
        </Stack>
      </Section>

      <Section title="Context">
        {detail && detail.context.length > 0 ? (
          <ul className="triage-list-bullets">
            {detail.context.map((item, index) => (
              <li key={index}>
                {`${item.effect === "raises" ? "Raises" : "Lowers"} risk: ${item.text}`}
                <OriginMark origin={item.origin} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="triage-body">No context data for this alert.</p>
        )}
      </Section>

      <Section title="Linked alerts">
        {linked && linked.alerts.length > 0 ? (
          <Stack gap={3}>
            <p className="triage-body">
              {linked.summary}
              <OriginMark origin="fake" />
            </p>
            <p className="triage-body">{linked.alerts.map((entry) => entry.id).join(", ")}</p>
            <div>
              <Button kind="ghost" size="sm" onClick={onOpenLinked}>
                View all
              </Button>
            </div>
          </Stack>
        ) : (
          <p className="triage-body">No linked alerts.</p>
        )}
      </Section>

      <Section title="Recommendations">
        <Stack gap={3}>
          <Field label="Recommended action">{response.recommended_action.type}</Field>
          <Field label="Detail">{response.recommended_action.detail}</Field>
          <Field label="Review reasons">
            {response.review_reasons.length === 0 ? (
              "None"
            ) : (
              <ul className="triage-list-bullets">
                {response.review_reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            )}
          </Field>
          <Field label="Other measures">
            {detail && detail.other_measures.length > 0 ? (
              <ul className="triage-list-bullets">
                {detail.other_measures.map((measure) => (
                  <li key={measure.text}>
                    {measure.text}
                    <OriginMark origin="fake" />
                  </li>
                ))}
              </ul>
            ) : (
              "None for this alert."
            )}
          </Field>
          <div className="triage-form-area">
            {record !== null ? (
              <Tile>
                <Stack gap={3}>
                  <div className="triage-inline">
                    <Tag type={RESULT_TAG[record.result]}>
                      <span aria-hidden="true">{RESULT_MARK[record.result]} </span>
                      {record.result}
                    </Tag>
                    {showMovedMarker && (
                      <span className="triage-body">Moved to Done</span>
                    )}
                  </div>
                  <p className="triage-body">{record.actionText}</p>
                  <p className="triage-helper">
                    {`Evidence reviewed on ${formatTime(record.decidedAt)}`}
                  </p>
                </Stack>
              </Tile>
            ) : (
              draft !== null && (
                <ActionControls
                  idPrefix={idPrefix}
                  draft={draft}
                  onDraftChange={onDraftChange}
                  onApply={onApply}
                />
              )
            )}
          </div>
        </Stack>
      </Section>
    </article>
  );
}

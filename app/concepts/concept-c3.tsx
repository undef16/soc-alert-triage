import type { Severity } from "../../lib/schemas";
import { DETAIL, shortTime, type AlertView, type ListRow } from "./concepts-data";
import { Block, Button, Frame, Line, OriginTag, Shot, Tag } from "./concepts-frame";
import { BY_SEVERITY, LINKED, SEVERITIES, detailExtras, linkCount, type Origin } from "./concepts-v3-data";

type Segment = "all" | "ready" | "review" | "done";
type Result = "accepted" | "modified" | "rejected";
type Decisions = Partial<Record<string, Result>>;

const NO_TEXT = "[placeholder: not in the eval label]";

const RESULT_WORD: Record<Result, string> = { accepted: "Accepted", modified: "Modified", rejected: "Rejected" };

// Modify is an approval with the analyst's own action, so it shares the check mark.
const MARK: Record<Result, string> = { accepted: "✓", modified: "✓", rejected: "✗" };

const statusOf = (needsReview: boolean, result?: Result) =>
  result ? RESULT_WORD[result] : needsReview ? "Needs review" : "Ready to confirm";

// Static control: one segment is drawn as selected (or none, for the severity bar with no filter).
function Segments({ label, items, active }: { label: string; items: string[]; active?: number }) {
  return (
    <Block label={label}>
      <div className="concepts-switch" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
        {items.map((t, i) => (
          <span key={t} className={i === active ? "concepts-switch-on" : ""}>
            {t}
          </span>
        ))}
      </div>
    </Block>
  );
}

// Severity bar is the shift summary: it counts every open alert, whatever segment is active.
function SeverityBar({ decisions, filter }: { decisions: Decisions; filter?: Severity }) {
  const open = BY_SEVERITY.filter((r) => !decisions[r.id]);
  return (
    <Segments
      label="no Carbon pattern: severity summary bar"
      items={SEVERITIES.map((s) => `${s} ${open.filter((r) => r.severity === s).length}`)}
      active={filter ? SEVERITIES.indexOf(filter) : undefined}
    />
  );
}

const SEGMENTS: Segment[] = ["all", "ready", "review", "done"];

function inSegment(r: ListRow, segment: Segment, decisions: Decisions) {
  const done = Boolean(decisions[r.id]);
  if (segment === "all") return true;
  if (segment === "done") return done;
  return !done && (segment === "review") === r.needs_human_review;
}

function StatusSegments({ segment, decisions }: { segment: Segment; decisions: Decisions }) {
  const count = (s: Segment) => BY_SEVERITY.filter((r) => inSegment(r, s, decisions)).length;
  const names: Record<Segment, string> = {
    all: "All",
    ready: "Ready to confirm",
    review: "Needs review",
    done: "Done",
  };
  return (
    <Segments
      label="Carbon: content switcher (status)"
      items={SEGMENTS.map((s) => `${names[s]} ${count(s)}`)}
      active={SEGMENTS.indexOf(segment)}
    />
  );
}

// Row order matches the detail: severity, time, then "id: title". Marks sit at the right edge.
function Item({ row, selected, result }: { row: ListRow; selected: boolean; result?: Result }) {
  const links = linkCount(row.id);
  return (
    <div className={`concepts-c3-item ${selected ? "concepts-c3-selected" : ""}`}>
      <div className="concepts-c3-text">
        <Line>
          {row.severity} · {shortTime(row.timestamp)}
        </Line>
        <Line>
          {row.id}: {row.title}
        </Line>
      </div>
      <div className="concepts-c3-marks">
        {links > 0 && (
          <span className="concepts-c3-linkmark" role="img" aria-label={`${links} linked alerts`}>
            ↔ {links}
          </span>
        )}
        {result && (
          <span className="concepts-c3-result" role="img" aria-label={RESULT_WORD[result]}>
            {MARK[result]}
          </span>
        )}
      </div>
    </div>
  );
}

const MAX_CARDS = 8;

function List({
  segment,
  filter,
  current,
  decisions,
}: {
  segment: Segment;
  filter?: Severity;
  current?: string;
  decisions: Decisions;
}) {
  const rows = BY_SEVERITY.filter((r) => inSegment(r, segment, decisions) && (!filter || r.severity === filter));
  const idx = Math.max(0, rows.findIndex((r) => r.id === current));
  const start = Math.min(Math.max(0, idx - 2), Math.max(0, rows.length - MAX_CARDS));
  const shown = rows.slice(start, start + MAX_CARDS);
  return (
    <div className="concepts-c3-list">
      <SeverityBar decisions={decisions} filter={filter} />
      <StatusSegments segment={segment} decisions={decisions} />
      <Block label="Carbon: structured list (alert list)">
        {start > 0 && <div className="concepts-bar concepts-bar-narrow" />}
        {shown.map((r) => (
          <Item key={r.id} row={r} selected={r.id === current} result={decisions[r.id]} />
        ))}
        {start + MAX_CARDS < rows.length && <div className="concepts-bar concepts-bar-narrow" />}
      </Block>
    </div>
  );
}

// Every value that is not from the eval set or a recorded response says where it came from.
function OriginMark({ origin }: { origin: Origin }) {
  return <span className="concepts-c3-origin">{origin === "fake" ? "[fake]" : `(${origin})`}</span>;
}

function Heading({ children }: { children: string }) {
  return <div className="concepts-c3-h">{children}</div>;
}

function AlertDetails({ view, result }: { view: AlertView; result?: Result }) {
  return (
    <Block label="Carbon: structured list (alert details)">
      <Heading>Alert details</Heading>
      <div className="concepts-case-head">
        <Tag strong>{view.severity}</Tag>
        <Tag strong>{statusOf(view.needs_human_review, result)}</Tag>
        <Tag>{shortTime(view.timestamp)}</Tag>
        <OriginTag view={view} />
      </div>
      <Line>
        {view.source} · {view.classification} · confidence: {view.confidence ?? "[placeholder]"}
      </Line>
      <Line name="summary">{view.summary ?? NO_TEXT}</Line>
    </Block>
  );
}

// Count, source and time first, then the AI evidence, so the evidence sits before the decision.
function WhatHappened({ view }: { view: AlertView }) {
  const x = detailExtras(view.id);
  return (
    <Block label="Carbon: structured list (what happened)">
      <Heading>What happened</Heading>
      <Line>
        {x.count.text} <OriginMark origin={x.count.origin} /> · {view.source} · {x.window.text}{" "}
        <OriginMark origin={x.window.origin} />
      </Line>
      {view.evidence.slice(0, 4).map((e) => (
        <Line key={e.field} name={`${e.field} = ${e.value}`}>
          {e.why ?? NO_TEXT}
        </Line>
      ))}
    </Block>
  );
}

// Outside factors only (VPN, change ticket, travel, HR record). Not the AI evidence.
function Context({ view }: { view: AlertView }) {
  const items = detailExtras(view.id).context;
  return (
    <Block label="Carbon: structured list (context)">
      <Heading>Context</Heading>
      {items.length === 0 && <Line>(none)</Line>}
      {items.map((c) => (
        <Line key={c.text} name={c.effect === "raises" ? "Raises" : "Lowers"}>
          {c.text} <OriginMark origin={c.origin} />
        </Line>
      ))}
    </Block>
  );
}

function LinkedAlerts({ view }: { view: AlertView }) {
  const group = LINKED[view.id];
  return (
    <Block label="Carbon: structured list (linked alerts)">
      <Heading>Linked alerts</Heading>
      {group ? (
        <>
          <Line>
            {group.alerts.length} linked: {group.summary} <OriginMark origin="fake" />
          </Line>
          <Line>
            {group.alerts.map((a) => a.id).join(", ")} <span className="concepts-c3-link">View all</span>
          </Line>
        </>
      ) : (
        <Line>No linked alerts</Line>
      )}
    </Block>
  );
}

const CAPTION = {
  accept: "Approves the recommended action. The alert moves to Done.",
  modify: "Approves your custom action instead. The alert moves to Done.",
  reject: "No action is approved. The alert moves to Done.",
};

// One block holds the recommendation and the controls that decide it.
// After an action the record replaces the controls, and the recommendation stays.
function Recommendations({
  view,
  ticked,
  measuresOpen,
  custom,
  result,
}: {
  view: AlertView;
  ticked: boolean;
  measuresOpen: boolean;
  custom?: string;
  result?: Result;
}) {
  const needs = view.needs_human_review;
  const measures = detailExtras(view.id).other_measures;
  // On Needs review alerts the tick gates all three actions. Modify also needs a custom action.
  const gated = needs && !ticked;
  return (
    <Block label="no Carbon pattern: recommendations" className="concepts-decision">
      <Heading>Recommendations</Heading>
      <Line name="Recommended">
        {view.action_type} · {view.action_detail ?? NO_TEXT}
      </Line>
      <Line name="review_reasons">{view.review_reasons.length ? view.review_reasons.join("; ") : "(none)"}</Line>
      {view.origin === "eval-label" && <Line>[assumed for wireframe, not from computeReview()]</Line>}
      <Line>
        <span className="concepts-c3-link">
          {measuresOpen ? "Hide other measures" : `Show other measures (${measures.length})`}
        </span>
      </Line>
      {measuresOpen && (
        <Block label="Carbon: accordion (other measures)">
          {measures.map((m) => (
            <Line key={m.text}>
              {m.text} <OriginMark origin="fake" />
            </Line>
          ))}
        </Block>
      )}
      {result ? (
        <Block label="no Carbon pattern: decision record">
          <Line name="Result">
            <Tag strong>{RESULT_WORD[result]}</Tag>
          </Line>
          <Line name={result === "rejected" ? "Rejected action" : "Approved action"}>
            {result === "modified" ? custom : view.action_type}
          </Line>
          {needs && <Line name="Statement">[{ticked ? "x" : " "}] I reviewed the evidence (as set)</Line>}
          <Line name="By">[placeholder: analyst] · [placeholder: time]</Line>
        </Block>
      ) : (
        <>
          <Block label="Carbon: text input (custom action)" className="concepts-c3-input">
            <Line name="Custom action">
              {custom ?? <span className="concepts-c3-muted">[placeholder: your own action]</span>}
            </Line>
          </Block>
          {needs && (
            <div className="concepts-tick">
              <Block label="Carbon: checkbox">
                <Line>
                  [{ticked ? "x" : " "}] I reviewed the evidence <Tag>statement</Tag>
                </Line>
              </Block>
            </div>
          )}
          <div className="concepts-c3-actions">
            <Button primary disabled={gated}>
              Accept
            </Button>
            <div className="concepts-c3-caption">{CAPTION.accept}</div>
            <Button disabled={gated || !custom}>Modify</Button>
            <div className="concepts-c3-caption">{CAPTION.modify}</div>
            <Button disabled={gated}>Reject</Button>
            <div className="concepts-c3-caption">{CAPTION.reject}</div>
          </div>
        </>
      )}
    </Block>
  );
}

function Detail({
  view,
  ticked = false,
  measuresOpen = false,
  custom,
  result,
}: {
  view: AlertView;
  ticked?: boolean;
  measuresOpen?: boolean;
  custom?: string;
  result?: Result;
}) {
  return (
    <div className="concepts-c3-detail">
      <Block label="Carbon: header (detail panel)" className="concepts-c3-head">
        {view.id}: {view.title}
      </Block>
      <AlertDetails view={view} result={result} />
      <WhatHappened view={view} />
      <Context view={view} />
      <LinkedAlerts view={view} />
      <Recommendations view={view} ticked={ticked} measuresOpen={measuresOpen} custom={custom} result={result} />
    </div>
  );
}

function EmptyDetail() {
  return (
    <div className="concepts-c3-detail">
      <Block label="Carbon: header (detail panel)" className="concepts-c3-head">
        Select an alert
      </Block>
      <div className="concepts-c3-empty" />
    </div>
  );
}

// One column, top-down: title, the table, then Close.
function LinkedPopup({ view }: { view: AlertView }) {
  const group = LINKED[view.id];
  if (!group) return null;
  return (
    <Block label="Carbon: modal (linked alerts)">
      <div className="concepts-c3-h">
        Linked alerts for {view.id} ({group.alerts.length})
      </div>
      <Line>
        Why linked: {group.summary} <OriginMark origin="fake" />
      </Line>
      <Block label="Carbon: data table" className="concepts-c3-table">
        <div className="concepts-c3-trow concepts-c3-thead">
          <span>id</span>
          <span>source</span>
          <span>time</span>
          <span>title</span>
          <span>why linked</span>
        </div>
        {group.alerts.map((a) => (
          <div key={a.id} className="concepts-c3-trow">
            <span>{a.id}</span>
            <span>{a.source}</span>
            <span>{shortTime(a.timestamp)}</span>
            <span>{a.title}</span>
            <span>{a.reason}</span>
          </div>
        ))}
      </Block>
      <div className="concepts-actions">
        <Button>Close</Button>
      </div>
    </Block>
  );
}

function Screen({
  segment,
  filter,
  view,
  decisions = {},
  ticked,
  measuresOpen,
  custom,
  popup = false,
}: {
  segment: Segment;
  filter?: Severity;
  view?: AlertView;
  decisions?: Decisions;
  ticked?: boolean;
  measuresOpen?: boolean;
  custom?: string;
  popup?: boolean;
}) {
  return (
    <Frame nav={false} overlay={popup && view ? <LinkedPopup view={view} /> : undefined} dim={popup}>
      <div className="concepts-split concepts-split-c3">
        <List segment={segment} filter={filter} current={view?.id} decisions={decisions} />
        {view ? (
          <Detail
            view={view}
            ticked={ticked}
            measuresOpen={measuresOpen}
            custom={custom}
            result={decisions[view.id]}
          />
        ) : (
          <EmptyDetail />
        )}
      </div>
    </Frame>
  );
}

// Analyst input drawn in the expanded frame. Typed by the analyst, so not data.
const CUSTOM_011 = "Phone user-0142 to confirm the new device";

export function ConceptC3() {
  const a006 = DETAIL["alert-006"];
  const a003 = DETAIL["alert-003"];
  const a011 = DETAIL["alert-011"];
  return (
    <div className="concepts-stack">
      <Shot caption="Empty state: All segment, nothing selected. The detail panel says Select an alert">
        <Screen segment="all" />
      </Shot>
      <Shot caption="alert-006, All segment, severity Low clicked (filter on). Ready to confirm: no tick. Modify stays disabled until the custom action has text. 2 clicks: select, Accept">
        <Screen segment="all" filter="Low" view={a006} />
      </Shot>
      <Shot caption="alert-011, Needs review segment, tick not set: Accept, Modify and Reject disabled. Other measures collapsed. 3 clicks: select, tick, Accept">
        <Screen segment="review" view={a011} />
      </Shot>
      <Shot caption="alert-011, expanded state: other measures open, custom action typed, tick set. All three actions enabled">
        <Screen segment="review" view={a011} ticked measuresOpen custom={CUSTOM_011} />
      </Shot>
      <Shot caption="alert-011, View all clicked: the linked alerts open in a modal with a table. 1 click to open, 1 to close">
        <Screen segment="review" view={a011} popup />
      </Shot>
      <Shot caption="After Accept on alert-011: it leaves Needs review (11 to 10) and moves to Done (1), with a check mark. Medium drops to 4. The panel keeps the record in place of the controls. A Modify record looks the same, with Modified and the custom action">
        <Screen segment="done" view={a011} decisions={{ "alert-011": "accepted" }} ticked />
      </Shot>
      <Shot caption="After Reject on alert-003: Done shows an X on alert-003 and a check on alert-011. High drops to 3. The record keeps the tick as set. No reason field, no next step">
        <Screen
          segment="done"
          view={a003}
          decisions={{ "alert-011": "accepted", "alert-003": "rejected" }}
          ticked
        />
      </Shot>
    </div>
  );
}

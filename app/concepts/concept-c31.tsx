import type { ReactNode } from "react";
import type { Severity } from "../../lib/schemas";
import { DETAIL, shortTime, type AlertView, type ListRow } from "./concepts-data";
import { Block, Button, Frame, Line, OriginTag, Shot, Tag } from "./concepts-frame";
import { BY_SEVERITY, LINKED, SEVERITIES, detailExtras, linkCount, type Origin } from "./concepts-v3-data";

// Self-contained on purpose: C v3 (concept-c3.tsx) stays exactly as it was reviewed.
// Text in C v3.1 wraps and is never cut, so blocks sit inside the concepts-c31 wrapper (see CSS).

type Tab = "review" | "done";
type Choice = "accept" | "modify" | "reject";
type Decisions = Partial<Record<string, Choice>>;

const NO_TEXT = "[placeholder: not in the eval label]";

const RESULT_WORD: Record<Choice, string> = { accept: "Accepted", modify: "Modified", reject: "Rejected" };
const CHOICE_WORD: Record<Choice, string> = { accept: "Accept", modify: "Modify", reject: "Reject" };
// Modify is an approval with the analyst's own action, so it shares the check mark.
const MARK: Record<Choice, string> = { accept: "✓", modify: "✓", reject: "✗" };

const CAPTION: Record<Choice, string> = {
  accept: "Approves the recommended action. The alert moves to Done.",
  modify: "Approves your custom action instead. The alert moves to Done.",
  reject: "No action is approved. The alert moves to Done.",
};

// "AI ready" = no review rule fired (needs_human_review is false in the data).
const aiReady = (needsReview: boolean) => !needsReview;

const statusOf = (needsReview: boolean, result?: Choice) =>
  result ? RESULT_WORD[result] : aiReady(needsReview) ? "AI ready" : "Needs review";

// AI-ready alerts start with Accept chosen. Every other alert starts with no choice.
const defaultChoice = (view: AlertView): Choice | undefined =>
  aiReady(view.needs_human_review) ? "accept" : undefined;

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

const inTab = (r: ListRow, tab: Tab, decisions: Decisions) => (tab === "done") === Boolean(decisions[r.id]);

function Tabs({ tab, decisions }: { tab: Tab; decisions: Decisions }) {
  const n = (t: Tab) => BY_SEVERITY.filter((r) => inTab(r, t, decisions)).length;
  return (
    <Segments
      label="Carbon: tabs"
      items={[`Needs review ${n("review")}`, `Done ${n("done")}`]}
      active={tab === "review" ? 0 : 1}
    />
  );
}

// Counts are inside the active tab. A click filters the list inside the tab.
function SeverityBar({ tab, decisions, filter }: { tab: Tab; decisions: Decisions; filter?: Severity }) {
  const rows = BY_SEVERITY.filter((r) => inTab(r, tab, decisions));
  return (
    <Segments
      label="no Carbon pattern: severity bar"
      items={SEVERITIES.map((s) => `${s} ${rows.filter((r) => r.severity === s).length}`)}
      active={filter ? SEVERITIES.indexOf(filter) : undefined}
    />
  );
}

// Three lines: severity and time (result or AI ready on the right), the wrapped title, then "n linked".
function Item({ row, tab, selected, result }: { row: ListRow; tab: Tab; selected: boolean; result?: Choice }) {
  const links = linkCount(row.id);
  return (
    <div className={`concepts-c31-item ${selected ? "concepts-c31-selected" : ""}`}>
      <div className="concepts-c31-itemtop">
        <span className="concepts-c31-grow">
          {row.severity} · {shortTime(row.timestamp)}
        </span>
        {result ? (
          <span className="concepts-c31-result">
            <span aria-hidden="true">{MARK[result]}</span> {RESULT_WORD[result]}
          </span>
        ) : (
          tab === "review" && aiReady(row.needs_human_review) && <Tag>AI ready</Tag>
        )}
      </div>
      <div className="concepts-c31-title">
        {row.id}: {row.title}
      </div>
      {links > 0 && <div className="concepts-c31-linked">{links} linked</div>}
    </div>
  );
}

const MAX_CARDS = 7;

function List({
  tab,
  filter,
  current,
  decisions,
}: {
  tab: Tab;
  filter?: Severity;
  current?: string;
  decisions: Decisions;
}) {
  const rows = BY_SEVERITY.filter((r) => inTab(r, tab, decisions) && (!filter || r.severity === filter));
  const idx = Math.max(0, rows.findIndex((r) => r.id === current));
  const start = Math.min(Math.max(0, idx - 2), Math.max(0, rows.length - MAX_CARDS));
  const shown = rows.slice(start, start + MAX_CARDS);
  return (
    <div className="concepts-c31-list">
      <Tabs tab={tab} decisions={decisions} />
      <SeverityBar tab={tab} decisions={decisions} filter={filter} />
      <Block label="Carbon: structured list (alert list)">
        {start > 0 && <div className="concepts-bar concepts-bar-narrow" />}
        {shown.map((r) => (
          <Item key={r.id} row={r} tab={tab} selected={r.id === current} result={decisions[r.id]} />
        ))}
        {start + MAX_CARDS < rows.length && <div className="concepts-bar concepts-bar-narrow" />}
      </Block>
    </div>
  );
}

function OriginMark({ origin }: { origin: Origin }) {
  return <span className="concepts-c31-origin">{origin === "fake" ? "[fake]" : `(${origin})`}</span>;
}

function Heading({ children }: { children: ReactNode }) {
  return <div className="concepts-c31-h">{children}</div>;
}

// Severity first, then the title. Stays at the top when the panel scrolls.
function DetailHead({ view }: { view: AlertView }) {
  return (
    <Block label="Carbon: header (detail panel)" className="concepts-c31-head">
      <Tag strong>{view.severity}</Tag>
      <div className="concepts-c31-headtitle">
        {view.id}: {view.title}
      </div>
    </Block>
  );
}

function AlertDetails({ view, result }: { view: AlertView; result?: Choice }) {
  return (
    <Block label="Carbon: structured list (alert details)">
      <Heading>Alert details</Heading>
      <Line>{shortTime(view.timestamp)}</Line>
      <div className="concepts-case-head">
        <Tag strong>{statusOf(view.needs_human_review, result)}</Tag>
        <OriginTag view={view} />
      </div>
      <Line>
        {view.source} · {view.classification} · confidence: {view.confidence ?? "[placeholder]"}
      </Line>
      <Line name="summary">{view.summary ?? NO_TEXT}</Line>
    </Block>
  );
}

const PREVIEW_FIELDS = 2;

// Preview: count, source, time, then up to 2 evidence fields as field = value. View more shows everything.
function WhatHappened({ view, full }: { view: AlertView; full: boolean }) {
  const x = detailExtras(view.id);
  const rest = view.evidence.length - PREVIEW_FIELDS;
  return (
    <Block label="Carbon: structured list (what happened)">
      <Heading>What happened</Heading>
      <Line>
        {x.count.text} <OriginMark origin={x.count.origin} /> · {view.source} · {x.window.text}{" "}
        <OriginMark origin={x.window.origin} />
      </Line>
      {full ? (
        <>
          {view.evidence.map((e) => (
            <div key={e.field} className="concepts-c31-field">
              <b>
                {e.field} = {e.value}
              </b>
              <div>{e.why ?? NO_TEXT}</div>
            </div>
          ))}
          <div className="concepts-c31-sub">All alert fields</div>
          {view.payload.map(([k, v]) => (
            <Line key={k} name={k}>
              {v}
            </Line>
          ))}
          <Line>
            <span className="concepts-c31-link">Show less</span>
          </Line>
        </>
      ) : (
        <>
          <Line>
            {view.evidence
              .slice(0, PREVIEW_FIELDS)
              .map((e) => `${e.field} = ${e.value}`)
              .join(" · ")}
            {rest > 0 && ` · +${rest} more`}
          </Line>
          <Line>
            <span className="concepts-c31-link">View more</span>
          </Line>
        </>
      )}
    </Block>
  );
}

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
            {group.alerts.map((a) => a.id).join(", ")} <span className="concepts-c31-link">View all</span>
          </Line>
        </>
      ) : (
        <Line>No linked alerts</Line>
      )}
    </Block>
  );
}

// Apply needs an action, the tick, and for Modify a custom action.
const canApply = (choice: Choice | undefined, ticked: boolean, custom?: string) =>
  Boolean(choice) && ticked && (choice !== "modify" || Boolean(custom));

// Dropdown, its caption, the custom field (Modify only), the tick and, in the panel, Apply.
// The modal puts Apply in its footer instead.
function ActionControls({
  choice,
  ticked,
  custom,
  withApply = true,
}: {
  choice?: Choice;
  ticked: boolean;
  custom?: string;
  withApply?: boolean;
}) {
  const ready = canApply(choice, ticked, custom);
  return (
    <>
      <div className="concepts-c31-actrow">
        <Block label="Carbon: dropdown" className="concepts-c31-dropdown">
          {choice ? CHOICE_WORD[choice] : <span className="concepts-c31-muted">Choose your action</span>}{" "}
          <span aria-hidden="true">▾</span>
        </Block>
        <div className="concepts-c31-caption">{choice ? CAPTION[choice] : ""}</div>
      </div>
      {choice === "modify" && (
        <Block label="Carbon: text input (custom action)" className="concepts-c31-input">
          <Line name="Custom action">
            {custom ?? <span className="concepts-c31-muted">[placeholder: your own action]</span>}
          </Line>
        </Block>
      )}
      <Block label="Carbon: checkbox">
        <Line>
          [{ticked ? "x" : " "}] I reviewed the evidence <Tag>statement</Tag>
        </Line>
      </Block>
      {withApply && (
        <div className="concepts-actions">
          <Button primary disabled={!ready}>
            Apply
          </Button>
        </div>
      )}
    </>
  );
}

function Record({
  view,
  result,
  ticked,
  custom,
  moved,
}: {
  view: AlertView;
  result: Choice;
  ticked: boolean;
  custom?: string;
  moved: boolean;
}) {
  return (
    <Block label="no Carbon pattern: decision record">
      <Line name="Result">
        <Tag strong>
          {MARK[result]} {RESULT_WORD[result]}
        </Tag>
      </Line>
      {moved && <Line>Moved to Done</Line>}
      <Line name={result === "reject" ? "Rejected action" : "Approved action"}>
        {result === "modify" ? custom : view.action_type}
      </Line>
      {result === "modify" && <Line name="Recommended action was">{view.action_type}</Line>}
      <Line name="Statement">[{ticked ? "x" : " "}] I reviewed the evidence (as set)</Line>
      <Line name="By">[placeholder: analyst] · [placeholder: time]</Line>
    </Block>
  );
}

function Recommendations({
  view,
  choice,
  ticked,
  custom,
  result,
  moved = false,
}: {
  view: AlertView;
  choice?: Choice;
  ticked: boolean;
  custom?: string;
  result?: Choice;
  moved?: boolean;
}) {
  const measures = detailExtras(view.id).other_measures;
  return (
    <Block label="no Carbon pattern: recommendations" className="concepts-decision">
      <Heading>Recommendations</Heading>
      <Line name="Recommended action">{view.action_type}</Line>
      <Line>{view.action_detail ?? NO_TEXT}</Line>
      <Line name="review_reasons">{view.review_reasons.length ? view.review_reasons.join("; ") : "(none)"}</Line>
      {view.origin === "eval-label" && <Line>[assumed for wireframe, not from computeReview()]</Line>}
      <div className="concepts-c31-sub">Other measures</div>
      {measures.map((m) => (
        <Line key={m.text}>
          - {m.text} <OriginMark origin="fake" />
        </Line>
      ))}
      {result ? (
        <Record view={view} result={result} ticked={ticked} custom={custom} moved={moved} />
      ) : (
        <ActionControls choice={choice} ticked={ticked} custom={custom} />
      )}
    </Block>
  );
}

// A grey track on the right edge. The thumb shows which part of the panel is in view.
function ScrollMark({ at }: { at: "top" | "bottom" }) {
  return (
    <div className="concepts-c31-scroll" aria-hidden="true">
      <div className={`concepts-c31-thumb concepts-c31-thumb-${at}`} />
    </div>
  );
}

type View = "top" | "recommendations" | "full";

function Detail({
  view,
  show,
  choice,
  ticked = false,
  custom,
  result,
  moved = false,
}: {
  view: AlertView;
  show: View;
  choice?: Choice;
  ticked?: boolean;
  custom?: string;
  result?: Choice;
  moved?: boolean;
}) {
  return (
    <div className="concepts-c31-detail">
      <DetailHead view={view} />
      {show === "recommendations" ? (
        <div className="concepts-c31-above">Above: alert details, what happened, context, linked alerts</div>
      ) : (
        <>
          <AlertDetails view={view} result={result} />
          <WhatHappened view={view} full={show === "full"} />
          {show === "top" && (
            <>
              <Context view={view} />
              <LinkedAlerts view={view} />
            </>
          )}
        </>
      )}
      {show !== "full" && (
        <Recommendations
          view={view}
          choice={choice}
          ticked={ticked}
          custom={custom}
          result={result}
          moved={moved}
        />
      )}
      {show === "recommendations" && <ScrollMark at="bottom" />}
      {show === "full" && <ScrollMark at="top" />}
    </div>
  );
}

function EmptyDetail() {
  return (
    <div className="concepts-c31-detail">
      <div className="concepts-c31-empty">
        Select an alert to see what happened, the evidence and the recommendation.
      </div>
    </div>
  );
}

// Modal pattern: title bar with an X close, one column of content, one footer row (Cancel left, Apply right).
function LinkedPopup({ view, choice, ticked }: { view: AlertView; choice?: Choice; ticked: boolean }) {
  const group = LINKED[view.id];
  if (!group) return null;
  return (
    <Block label="Carbon: modal (linked alerts)" className="concepts-c31-modal">
      <div className="concepts-c31-modalhead">
        <span className="concepts-c31-grow">
          Linked alerts for {view.id} ({group.alerts.length})
        </span>
        <span className="concepts-c31-x" role="img" aria-label="Close">
          ✕
        </span>
      </div>
      <Line>
        Why linked: {group.summary} <OriginMark origin="fake" />
      </Line>
      <Block label="Carbon: data table" className="concepts-c31-table">
        <div className="concepts-c31-trow concepts-c31-thead">
          <span>id</span>
          <span>source</span>
          <span>time</span>
          <span>title</span>
          <span>why linked</span>
        </div>
        {group.alerts.map((a) => (
          <div key={a.id} className="concepts-c31-trow">
            <span>{a.id}</span>
            <span>{a.source}</span>
            <span>{shortTime(a.timestamp)}</span>
            <span>{a.title}</span>
            <span>{a.reason}</span>
          </div>
        ))}
      </Block>
      <div className="concepts-c31-sub">Decide {view.id}</div>
      <ActionControls choice={choice} ticked={ticked} withApply={false} />
      <div className="concepts-c31-modalfoot">
        <Button>Cancel</Button>
        <Button primary disabled={!canApply(choice, ticked)}>
          Apply
        </Button>
      </div>
    </Block>
  );
}

function Screen({
  tab = "review",
  filter,
  view,
  show = "top",
  decisions = {},
  choice,
  ticked,
  custom,
  popup = false,
}: {
  tab?: Tab;
  filter?: Severity;
  view?: AlertView;
  show?: View;
  decisions?: Decisions;
  choice?: Choice;
  ticked?: boolean;
  custom?: string;
  popup?: boolean;
}) {
  const full = show === "full";
  return (
    <Frame
      nav={false}
      overlay={popup && view ? <LinkedPopup view={view} choice={choice} ticked={Boolean(ticked)} /> : undefined}
      dim={popup}
    >
      <div className={`concepts-split concepts-c31 ${full ? "concepts-split-c31-full" : "concepts-split-c31"}`}>
        {!full && <List tab={tab} filter={filter} current={view?.id} decisions={decisions} />}
        {view ? (
          <Detail
            view={view}
            show={show}
            choice={choice ?? defaultChoice(view)}
            ticked={ticked}
            custom={custom}
            result={decisions[view.id]}
            moved={tab === "review" && Boolean(decisions[view.id])}
          />
        ) : (
          <EmptyDetail />
        )}
      </div>
    </Frame>
  );
}

// Typed by the analyst in the frame, so not data.
const CUSTOM_011 = "Phone user-0142 to confirm the new device";

export function ConceptC31() {
  const a006 = DETAIL["alert-006"];
  const a003 = DETAIL["alert-003"];
  const a011 = DETAIL["alert-011"];
  return (
    <div className="concepts-stack">
      <Shot caption="Nothing selected yet. The Needs review tab shows every open alert, and the panel explains what appears when you pick one">
        <Screen />
      </Shot>
      <Shot caption="An AI-ready alert (alert-006) with the Low filter on. The dropdown already says Accept and shows what Accept does. Apply waits for the tick">
        <Screen filter="Low" view={a006} />
      </Shot>
      <Shot caption="alert-011, which needs review. The analyst picked Accept and sees what it does. The tick is not set, so Apply is off. The panel is scrolled down to the recommendations">
        <Screen view={a011} show="recommendations" choice="accept" />
      </Shot>
      <Shot caption="alert-011 with Modify picked. The custom action field appears with the analyst's own action, the tick is set, and Apply is on">
        <Screen view={a011} show="recommendations" choice="modify" ticked custom={CUSTOM_011} />
      </Shot>
      <Shot caption="alert-011 with View more open. The panel fills the screen and shows every evidence field and every alert field in full. Show less goes back">
        <Screen view={a011} show="full" />
      </Shot>
      <Shot caption="alert-011 with its linked alerts open in a modal. Under the table, the analyst decides alert-011 right there: Reject is picked and the tick is set. The footer has Cancel and Apply, and the X in the title bar closes the modal">
        <Screen view={a011} popup choice="reject" ticked />
      </Shot>
      <Shot caption="Right after Apply with Modify on alert-011, still on the Needs review tab. The alert has left the list, the tabs show Needs review 14 and Done 1, and the panel keeps the record with the line Moved to Done">
        <Screen view={a011} show="recommendations" decisions={{ "alert-011": "modify" }} ticked custom={CUSTOM_011} />
      </Shot>
      <Shot caption="alert-011 in the Done tab. The row shows a check and Modified, and the panel keeps the record with the analyst's own action">
        <Screen tab="done" view={a011} show="recommendations" decisions={{ "alert-011": "modify" }} ticked custom={CUSTOM_011} />
      </Shot>
      <Shot caption="alert-003 after Apply with Reject. Done now holds alert-003 (Rejected) and alert-011 (Modified). The panel keeps the record">
        <Screen
          tab="done"
          view={a003}
          show="recommendations"
          decisions={{ "alert-011": "modify", "alert-003": "reject" }}
          ticked
        />
      </Shot>
    </div>
  );
}

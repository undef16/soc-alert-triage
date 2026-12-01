import { Button, ContainedList, ContainedListItem, DismissibleTag, Dropdown, OperationalTag, Tag } from "@carbon/react";
import type { Severity } from "../../lib/schemas";
import type { PrototypeAlert } from "./prototype-data";
import {
  MARK,
  RESULT_TAG,
  RESULT_WORD,
  SEVERITIES,
  SEVERITY_TAG,
  SORTS,
  isAiReady,
  shortTime,
  type Decision,
  type SortItem,
  type SortKey,
} from "./triage-state";

// Carbon's filter pattern: unselected severities are light operational tags in their severity color.
// The selected one is a filled high-contrast dismissible tag (its X clears the filter).
// Counts are inside the active tab.
export function SeverityFilter({
  alerts,
  filter,
  onFilter,
}: {
  alerts: PrototypeAlert[];
  filter: Severity | null;
  onFilter: (severity: Severity | null) => void;
}) {
  return (
    <div className="proto-severity" role="group" aria-label="Filter by severity">
      {SEVERITIES.map((s) => {
        const text = `${s} ${alerts.filter((a) => a.result?.severity === s).length}`;
        return filter === s ? (
          <DismissibleTag
            key={s}
            type="high-contrast"
            text={text}
            title="Clear filter"
            onClose={() => onFilter(null)}
          />
        ) : (
          <OperationalTag key={s} type={SEVERITY_TAG[s]} text={text} onClick={() => onFilter(s)} />
        );
      })}
      {filter && (
        <Button kind="ghost" size="sm" onClick={() => onFilter(null)}>
          Clear filter
        </Button>
      )}
    </div>
  );
}

// One quiet row above the list: how many alerts are shown, and the sort order.
export function ListToolbar({
  count,
  sort,
  onSort,
}: {
  count: number;
  sort: SortKey;
  onSort: (sort: SortKey) => void;
}) {
  return (
    <div className="proto-toolbar">
      <span className="proto-helper">
        {count} {count === 1 ? "alert" : "alerts"}
      </span>
      <Dropdown<SortItem>
        id="list-sort"
        type="inline"
        size="sm"
        titleText="Sort by"
        label="Sort by"
        items={SORTS}
        itemToString={(item) => item?.label ?? ""}
        selectedItem={SORTS.find((s) => s.id === sort)}
        onChange={({ selectedItem }) => selectedItem && onSort(selectedItem.id)}
      />
    </div>
  );
}

// Three lines: severity and time with the result (or AI ready) on the right, the title, then "N linked".
function Row({
  alert,
  decision,
  selected,
  inReview,
  onSelect,
}: {
  alert: PrototypeAlert;
  decision?: Decision;
  selected: boolean;
  inReview: boolean;
  onSelect: () => void;
}) {
  const links = alert.linked?.alerts.length ?? 0;
  return (
    <ContainedListItem onClick={onSelect} className={selected ? "proto-row proto-row--selected" : "proto-row"}>
      {selected && <span className="cds--visually-hidden">Selected. </span>}
      <span className="proto-row__top">
        <span className="proto-row__meta">
          {alert.result ? (
            <Tag size="sm" type={SEVERITY_TAG[alert.result.severity]}>
              {alert.result.severity}
            </Tag>
          ) : (
            <Tag size="sm" type="outline">
              No recorded response
            </Tag>
          )}
          <span className="proto-helper">{shortTime(alert.timestamp)}</span>
        </span>
        {decision ? (
          <Tag size="sm" type={RESULT_TAG[decision.choice]}>
            <span aria-hidden="true">{MARK[decision.choice]}</span> {RESULT_WORD[decision.choice]}
          </Tag>
        ) : (
          inReview &&
          isAiReady(alert) && (
            <Tag size="sm" type="teal">
              AI ready
            </Tag>
          )
        )}
      </span>
      <span className="proto-row__title">
        {alert.id}: {alert.title}
      </span>
      {links > 0 && <span className="proto-helper proto-row__links">{links} linked</span>}
    </ContainedListItem>
  );
}

export function AlertList({
  alerts,
  decisions,
  selectedId,
  inReview,
  onSelect,
}: {
  alerts: PrototypeAlert[];
  decisions: Record<string, Decision>;
  selectedId: string | null;
  inReview: boolean;
  onSelect: (id: string) => void;
}) {
  if (alerts.length === 0) return <p className="proto-body proto-list-empty">No alerts in this view.</p>;
  return (
    <ContainedList aria-label={inReview ? "Alerts that need review" : "Decided alerts"} kind="on-page">
      {alerts.map((a) => (
        <Row
          key={a.id}
          alert={a}
          decision={decisions[a.id]}
          selected={a.id === selectedId}
          inReview={inReview}
          onSelect={() => onSelect(a.id)}
        />
      ))}
    </ContainedList>
  );
}

"use client";

import {
  Button,
  ContainedList,
  ContainedListItem,
  DismissibleTag,
  Dropdown,
  OperationalTag,
  Tag,
} from "@carbon/react";
import type { Severity } from "@/lib/schemas";
import {
  RESULT_MARK,
  RESULT_TAG,
  SEVERITY_TAG,
  formatTime,
  statusTag,
  type DecisionRecord,
  type QueueItem,
  type SortOrder,
} from "./triage-state";

// Alert queue: severity filter, sort toolbar and list rows (HANDOVER §1).
// Rows show the severity tag, time + status/result on one line, the title,
// then "N linked". Selection is custom CSS (HANDOVER "Allowed overrides").
export interface AlertListProps {
  tab: "needs-review" | "done";
  tabItems: QueueItem[];
  visibleItems: QueueItem[];
  selectedId: string | null;
  severityFilter: Severity | null;
  sort: SortOrder;
  decisions: Record<string, DecisionRecord>;
  linkedCounts: Record<string, number>;
  onSelect: (id: string) => void;
  onSeverityFilter: (severity: Severity | null) => void;
  onSortChange: (sort: SortOrder) => void;
}

const SEVERITIES: Severity[] = ["Critical", "High", "Medium", "Low"];
const SORT_ITEMS = [
  { id: "severity" as SortOrder, text: "Severity" },
  { id: "newest" as SortOrder, text: "Newest first" },
  { id: "oldest" as SortOrder, text: "Oldest first" },
];

export default function AlertList({
  tab,
  tabItems,
  visibleItems,
  selectedId,
  severityFilter,
  sort,
  decisions,
  linkedCounts,
  onSelect,
  onSeverityFilter,
  onSortChange,
}: AlertListProps) {
  const counts: Record<Severity, number> = {
    Critical: 0,
    High: 0,
    Medium: 0,
    Low: 0,
  };
  for (const item of tabItems) {
    const severity = item.response?.severity;
    if (severity !== undefined) counts[severity] += 1;
  }

  return (
    <>
      <div className="triage-filter" role="group" aria-label="Filter by severity">
        <div className="triage-inline">
          {SEVERITIES.map((severity) =>
            severityFilter === severity ? (
              <DismissibleTag
                key={severity}
                type="high-contrast"
                text={`${severity} ${counts[severity]}`}
                title="Clear filter"
                onClose={() => onSeverityFilter(null)}
              />
            ) : (
              <OperationalTag
                key={severity}
                type={SEVERITY_TAG[severity]}
                text={`${severity} ${counts[severity]}`}
                onClick={() => onSeverityFilter(severity)}
              />
            ),
          )}
          {severityFilter !== null && (
            <Button kind="ghost" size="sm" onClick={() => onSeverityFilter(null)}>
              Clear filter
            </Button>
          )}
        </div>
      </div>
      <div className="triage-toolbar triage-filter">
        <span className="triage-helper">{`${visibleItems.length} ${visibleItems.length === 1 ? "alert" : "alerts"}`}</span>
        <Dropdown
          id={`triage-sort-${tab}`}
          type="inline"
          size="sm"
          titleText="Sort by"
          label="Sort by"
          items={SORT_ITEMS}
          itemToString={(item: { id: SortOrder; text: string } | null) =>
            item ? item.text : ""
          }
          selectedItem={SORT_ITEMS.find((item) => item.id === sort) ?? null}
          onChange={(data: {
            selectedItem: { id: SortOrder; text: string } | null;
          }) => {
            if (data.selectedItem !== null) onSortChange(data.selectedItem.id);
          }}
        />
      </div>
      {visibleItems.length === 0 ? (
        <p className="triage-body triage-filter">No alerts in this view.</p>
      ) : (
        <ContainedList
          kind="on-page"
          aria-label={tab === "needs-review" ? "Alerts needing review" : "Decided alerts"}
        >
          {visibleItems.map((item) => {
            const record = decisions[item.alert.id];
            const selected = item.alert.id === selectedId;
            const status = statusTag(item.response !== null);
            return (
              <ContainedListItem
                key={item.alert.id}
                className={selected ? "triage-row triage-row--selected" : "triage-row"}
                onClick={() => onSelect(item.alert.id)}
              >
                <div className="triage-row__top">
                  {item.response !== null && (
                    <Tag type={SEVERITY_TAG[item.response.severity]} size="sm">
                      {item.response.severity}
                    </Tag>
                  )}
                  <span className="triage-helper">
                    {formatTime(item.alert.timestamp)}
                  </span>
                  {record !== undefined ? (
                    <Tag type={RESULT_TAG[record.result]} size="sm">
                      <span aria-hidden="true">{RESULT_MARK[record.result]} </span>
                      {record.result}
                    </Tag>
                  ) : (
                    <Tag type={status.tagType} size="sm">
                      {status.text}
                    </Tag>
                  )}
                </div>
                <div className="triage-row__title">
                  {selected && <span className="cds--visually-hidden">Selected. </span>}
                  {item.alert.title}
                </div>
                <div className="triage-helper triage-row__linked">
                  {`${linkedCounts[item.alert.id] ?? 0} linked`}
                </div>
              </ContainedListItem>
            );
          })}
        </ContainedList>
      )}
    </>
  );
}

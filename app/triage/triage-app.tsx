"use client";

import { useMemo, useState } from "react";
import {
  Header,
  HeaderName,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
} from "@carbon/react";
import type { Severity } from "@/lib/schemas";
import AlertDetail from "./alert-detail";
import AlertList from "./alert-list";
import LinkedAlertsModal from "./linked-alerts-modal";
import type { TriageData } from "./page";
import {
  buildRecord,
  initialDraft,
  visibleAlerts,
  type DecisionRecord,
  type Draft,
  type QueueItem,
  type SortOrder,
  type TriageTab,
} from "./triage-state";

// Frame: theme, header, queue tabs, panels, footer, client state (HANDOVER
// §1 frame + §3 layout). Queue and detail panels scroll independently; the
// page itself does not scroll. State is in-memory and resets on reload.
// Footer line is the recorded-only label (HANDOVER §7, research R9).
export default function TriageApp({ data }: { data: TriageData }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<TriageTab>("needs-review");
  const [severityFilter, setSeverityFilter] = useState<Severity | null>(null);
  const [sort, setSort] = useState<SortOrder>("severity");
  const [decisions, setDecisions] = useState<Record<string, DecisionRecord>>({});
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [modalId, setModalId] = useState<string | null>(null);

  const items: QueueItem[] = useMemo(
    () =>
      data.alerts.map((alert) => ({
        alert,
        response: data.responses[alert.id] ?? null,
        failureReason: data.failures[alert.id] ?? null,
        decided: decisions[alert.id] !== undefined,
      })),
    [data, decisions],
  );
  const needsCount = items.filter((item) => !item.decided).length;
  const doneCount = items.length - needsCount;

  const visible = useMemo(
    () => visibleAlerts(items, tab, severityFilter, sort),
    [items, tab, severityFilter, sort],
  );
  const tabItems = useMemo(
    () =>
      items.filter((item) =>
        tab === "needs-review" ? !item.decided : item.decided,
      ),
    [items, tab],
  );
  const linkedCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const alert of data.alerts) {
      counts[alert.id] = data.extras.linked[alert.id]?.alerts.length ?? 0;
    }
    return counts;
  }, [data]);

  const selected = items.find((item) => item.alert.id === selectedId) ?? null;

  const draftFor = (id: string): Draft => {
    const existing = drafts[id];
    if (existing) return existing;
    const item = items.find((entry) => entry.alert.id === id);
    return initialDraft(item?.response != null);
  };

  const applyFor = (id: string) => {
    const item = items.find((entry) => entry.alert.id === id);
    const record = buildRecord(
      draftFor(id),
      item?.response ?? null,
      new Date().toISOString(),
    );
    if (record !== null) {
      setDecisions((prev) => ({ ...prev, [id]: record }));
    }
  };

  const switchTab = (next: TriageTab) => {
    setTab(next);
    setSeverityFilter(null);
  };

  const modalItem =
    modalId === null
      ? null
      : (items.find((item) => item.alert.id === modalId) ?? null);

  return (
    <>
      <Header aria-label="SOC Alert Triage">
        <HeaderName prefix="SOC" href="/triage">
          Alert Triage
        </HeaderName>
      </Header>
      <main className="triage-main">
        <div className="triage-panels">
          <nav className="triage-queue" aria-label="Alert queue">
            <Tabs
              selectedIndex={tab === "needs-review" ? 0 : 1}
              onChange={(state: { selectedIndex: number }) =>
                switchTab(state.selectedIndex === 0 ? "needs-review" : "done")
              }
            >
              <TabList contained fullWidth aria-label="Triage queue tabs">
                <Tab>{`Needs review ${needsCount}`}</Tab>
                <Tab>{`Done ${doneCount}`}</Tab>
              </TabList>
              <TabPanels>
                <TabPanel>
                  {tab === "needs-review" && (
                    <AlertList
                      tab="needs-review"
                      tabItems={tabItems}
                      visibleItems={visible}
                      selectedId={selectedId}
                      severityFilter={severityFilter}
                      sort={sort}
                      decisions={decisions}
                      linkedCounts={linkedCounts}
                      onSelect={setSelectedId}
                      onSeverityFilter={setSeverityFilter}
                      onSortChange={setSort}
                    />
                  )}
                </TabPanel>
                <TabPanel>
                  {tab === "done" && (
                    <AlertList
                      tab="done"
                      tabItems={tabItems}
                      visibleItems={visible}
                      selectedId={selectedId}
                      severityFilter={severityFilter}
                      sort={sort}
                      decisions={decisions}
                      linkedCounts={linkedCounts}
                      onSelect={setSelectedId}
                      onSeverityFilter={setSeverityFilter}
                      onSortChange={setSort}
                    />
                  )}
                </TabPanel>
              </TabPanels>
            </Tabs>
          </nav>
          <div className="triage-detail">
            <AlertDetail
              key={selected?.alert.id ?? "none"}
              alert={selected?.alert ?? null}
              response={selected?.response ?? null}
              failureReason={selected?.failureReason ?? null}
              extras={data.extras}
              draft={selected === null ? null : draftFor(selected.alert.id)}
              record={
                selected === null
                  ? null
                  : (decisions[selected.alert.id] ?? null)
              }
              showMovedMarker={tab === "needs-review"}
              idPrefix={selected === null ? "panel-none" : `panel-${selected.alert.id}`}
              loadError={data.loadError}
              onDraftChange={(draft) =>
                selected !== null &&
                setDrafts((prev) => ({ ...prev, [selected.alert.id]: draft }))
              }
              onApply={() => selected !== null && applyFor(selected.alert.id)}
              onOpenLinked={() => selected !== null && setModalId(selected.alert.id)}
            />
          </div>
        </div>
        <footer className="triage-footer">
          <span className="triage-helper">Prototype. Recorded AI responses only.</span>
        </footer>
      </main>
      {modalItem !== null && (
        <LinkedAlertsModal
          alert={modalItem.alert}
          response={modalItem.response}
          group={data.extras.linked[modalItem.alert.id]}
          draft={draftFor(modalItem.alert.id)}
          record={decisions[modalItem.alert.id] ?? null}
          showMovedMarker={tab === "needs-review"}
          idPrefix={`modal-${modalItem.alert.id}`}
          onDraftChange={(draft) =>
            setDrafts((prev) => ({ ...prev, [modalItem.alert.id]: draft }))
          }
          onApply={() => applyFor(modalItem.alert.id)}
          onClose={() => setModalId(null)}
        />
      )}
    </>
  );
}

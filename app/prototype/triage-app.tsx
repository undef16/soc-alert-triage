"use client";

import { Header, HeaderName, Tab, TabList, TabPanel, TabPanels, Tabs, Theme } from "@carbon/react";
import { useState } from "react";
import type { Severity } from "../../lib/schemas";
import { AlertDetail, EmptyDetail } from "./alert-detail";
import { AlertList, ListToolbar, SeverityFilter } from "./alert-list";
import { LinkedAlertsModal } from "./linked-alerts-modal";
import type { PrototypeAlert } from "./prototype-data";
import { canApply, initialDraft, sortAlerts, type Decision, type Draft, type SortKey } from "./triage-state";

const REVIEW = 0;
const DONE = 1;

// Built from concept C v3.1. All state is in memory: a reload resets it. The AI only suggests;
// nothing happens to an alert until the analyst ticks "I reviewed the evidence" and clicks Apply.
export function TriageApp({ alerts }: { alerts: PrototypeAlert[] }) {
  const [tab, setTab] = useState(REVIEW);
  const [filter, setFilter] = useState<Severity | null>(null);
  const [sort, setSort] = useState<SortKey>("severity");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [linkedOpen, setLinkedOpen] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});

  const open = alerts.filter((a) => !decisions[a.id]);
  const done = alerts.filter((a) => decisions[a.id]);
  const inTab = tab === REVIEW ? open : done;
  // Sort works inside the active tab and the severity filter.
  const shown = sortAlerts(filter ? inTab.filter((a) => a.result?.severity === filter) : inTab, sort);

  const selected = alerts.find((a) => a.id === selectedId) ?? null;
  const draftOf = (a: PrototypeAlert) => drafts[a.id] ?? initialDraft(a);
  const setDraft = (id: string, draft: Draft) => setDrafts((d) => ({ ...d, [id]: draft }));

  // The alert leaves Needs review at once. It stays selected, so the panel shows the record.
  const apply = (a: PrototypeAlert) => {
    const draft = draftOf(a);
    if (!canApply(draft) || draft.choice === null) return;
    setDecisions((d) => ({ ...d, [a.id]: { ...draft, choice: draft.choice!, decidedAt: new Date().toISOString() } }));
    setLinkedOpen(false);
  };

  const select = (id: string) => {
    setSelectedId(id);
    setExpanded(false);
  };

  const list = (inReview: boolean) => (
    <>
      <SeverityFilter alerts={inTab} filter={filter} onFilter={setFilter} />
      <ListToolbar count={shown.length} sort={sort} onSort={setSort} />
      <AlertList
        alerts={shown}
        decisions={decisions}
        selectedId={selectedId}
        inReview={inReview}
        onSelect={select}
      />
    </>
  );

  const moved = tab === REVIEW && selected !== null && Boolean(decisions[selected.id]);

  return (
    // Carbon's ready CSS defines its color tokens only inside a theme class, so the app sits in a Theme.
    <Theme theme="white" className="proto-app">
      <Header aria-label="SOC Alert Triage">
        <HeaderName href="/prototype" prefix="SOC">
          Alert Triage
        </HeaderName>
      </Header>
      <main className="proto-main">
        <div className="proto-panels">
          <nav className="proto-list" aria-label="Alert queue">
            <Tabs
              selectedIndex={tab}
              onChange={({ selectedIndex }) => {
                setTab(selectedIndex);
                setFilter(null);
              }}
            >
              <TabList aria-label="Queue" contained fullWidth>
                <Tab>{`Needs review ${open.length}`}</Tab>
                <Tab>{`Done ${done.length}`}</Tab>
              </TabList>
              <TabPanels>
                <TabPanel className="proto-tabpanel">{tab === REVIEW && list(true)}</TabPanel>
                <TabPanel className="proto-tabpanel">{tab === DONE && list(false)}</TabPanel>
              </TabPanels>
            </Tabs>
          </nav>
          <div className="proto-detail">
          {selected ? (
            <AlertDetail
              alert={selected}
              draft={draftOf(selected)}
              decision={decisions[selected.id]}
              moved={moved}
              expanded={expanded}
              onToggleExpanded={() => setExpanded((e) => !e)}
              onDraftChange={(d) => setDraft(selected.id, d)}
              onApply={() => apply(selected)}
              onOpenLinked={() => setLinkedOpen(true)}
            />
          ) : (
            <EmptyDetail />
          )}
          </div>
        </div>
        <footer className="proto-footer">
          Prototype. Recorded AI responses only. Context marked [fake] is invented. Labels and review rules: draft v0,
          pending security review.
        </footer>
      </main>
      {selected && (
        <LinkedAlertsModal
          alert={selected}
          open={linkedOpen}
          draft={draftOf(selected)}
          decision={decisions[selected.id]}
          moved={moved}
          onDraftChange={(d) => setDraft(selected.id, d)}
          onApply={() => apply(selected)}
          onClose={() => setLinkedOpen(false)}
        />
      )}
    </Theme>
  );
}

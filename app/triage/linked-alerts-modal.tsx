"use client";

import {
  Button,
  ComposedModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
  Tag,
  Tile,
} from "@carbon/react";
import type { Alert, TriageResult } from "@/lib/schemas";
import ActionControls from "./action-controls";
import {
  KIND,
  RESULT_MARK,
  RESULT_TAG,
  canApply,
  formatTime,
  type DecisionRecord,
  type Draft,
  type LinkedGroup,
} from "./triage-state";

// Linked-alerts modal (HANDOVER §1 modal + §3 modal order, research R4/R10).
// Body order: link reason, table (id/source/time/title/reason), then
// "Decide <id>" with the action form rendered showApply={false}. The footer
// owns the single primary action (HANDOVER §2): Cancel (secondary) + the
// action-named apply button. A decided alert shows the record with no footer
// apply. ComposedModal, not Modal, because the footer button kind follows
// the chosen action (HANDOVER §1).
export interface LinkedAlertsModalProps {
  alert: Alert;
  response: TriageResult | null;
  group: LinkedGroup | undefined;
  draft: Draft | null;
  record: DecisionRecord | null;
  showMovedMarker: boolean;
  idPrefix: string;
  onDraftChange: (draft: Draft) => void;
  onApply: () => void;
  onClose: () => void;
}

export default function LinkedAlertsModal({
  alert,
  response,
  group,
  draft,
  record,
  showMovedMarker,
  idPrefix,
  onDraftChange,
  onApply,
  onClose,
}: LinkedAlertsModalProps) {
  const entries = group?.alerts ?? [];
  // Footer kind follows the chosen action via the shared KIND map (HANDOVER §2:
  // kind map lives in one place only). Nothing chosen yet: primary.
  const applyKind =
    draft === null || draft.choice === null ? "primary" : KIND[draft.choice];
  const applyLabel = draft?.choice ?? "Apply";

  return (
    <ComposedModal size="lg" open onClose={onClose}>
      <ModalHeader title={`Linked alerts for ${alert.id}`} />
      <ModalBody>
        <Stack gap={5}>
          <p className="triage-body triage-modal-intro">
            {group ? (
              <>
                {group.summary}
                <span className="triage-origin"> [fake]</span>
              </>
            ) : (
              "No linked alerts."
            )}
          </p>
          {entries.length > 0 && (
            <TableContainer>
              <Table size="sm" aria-label={`Alerts linked to ${alert.id}`} useZebraStyles={false}>
                <TableHead>
                  <TableRow>
                    <TableHeader>ID</TableHeader>
                    <TableHeader>Source</TableHeader>
                    <TableHeader>Time</TableHeader>
                    <TableHeader>Title</TableHeader>
                    <TableHeader>Reason</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {entries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{entry.id}</TableCell>
                      <TableCell>{entry.source}</TableCell>
                      <TableCell>{formatTime(entry.timestamp)}</TableCell>
                      <TableCell>{entry.title}</TableCell>
                      <TableCell>
                        {entry.reason}
                        <span className="triage-origin"> [fake]</span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          <div className="triage-modal-decide">
            <h4 className="triage-subheading">{`Decide ${alert.id}`}</h4>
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
              response !== null &&
              draft !== null && (
                <ActionControls
                  idPrefix={idPrefix}
                  draft={draft}
                  onDraftChange={onDraftChange}
                  onApply={onApply}
                  showApply={false}
                />
              )
            )}
          </div>
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button kind="secondary" onClick={onClose}>
          Cancel
        </Button>
        {record === null && response !== null && draft !== null && (
          <Button kind={applyKind} disabled={!canApply(draft)} onClick={onApply}>
            {applyLabel}
          </Button>
        )}
      </ModalFooter>
    </ComposedModal>
  );
}

import {
  Button,
  ComposedModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@carbon/react";
import { ActionControls, ApplyButton } from "./action-controls";
import { DecisionRecord } from "./alert-detail";
import type { PrototypeAlert } from "./prototype-data";
import { shortTime, type Decision, type Draft } from "./triage-state";

const HEADERS = ["id", "source", "time", "title", "why linked"];

// The chain of linked alerts, then the decision for the current alert. The action button sits in the
// footer. ComposedModal, not Modal: Modal's primary button can only be primary or danger, and the
// button follows the chosen action (Accept primary, Modify tertiary, Reject danger).
export function LinkedAlertsModal({
  alert,
  open,
  draft,
  decision,
  moved,
  onDraftChange,
  onApply,
  onClose,
}: {
  alert: PrototypeAlert;
  open: boolean;
  draft: Draft;
  decision?: Decision;
  moved: boolean;
  onDraftChange: (draft: Draft) => void;
  onApply: () => void;
  onClose: () => void;
}) {
  const group = alert.linked;
  if (!group || !alert.result) return null;
  return (
    <ComposedModal open={open} size="lg" onClose={onClose}>
      <ModalHeader title={`Linked alerts for ${alert.id} (${group.alerts.length})`} />
      <ModalBody>
        <p className="proto-modal-intro">
          Why linked: {group.summary} <span className="proto-origin">[fake]</span>
        </p>
        <Table size="sm" useZebraStyles={false} aria-label={`Alerts linked to ${alert.id}`}>
          <TableHead>
            <TableRow>
              {HEADERS.map((h) => (
                <TableHeader key={h}>{h}</TableHeader>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {group.alerts.map((a) => (
              <TableRow key={a.id}>
                <TableCell>{a.id}</TableCell>
                <TableCell>{a.source}</TableCell>
                <TableCell>{shortTime(a.timestamp)}</TableCell>
                <TableCell>{a.title}</TableCell>
                <TableCell>
                  {a.reason} <span className="proto-origin">[fake]</span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <h3 className="proto-section__title proto-modal-decide">Decide {alert.id}</h3>
        {decision ? (
          <DecisionRecord result={alert.result} decision={decision} moved={moved} />
        ) : (
          <ActionControls idPrefix={`modal-${alert.id}`} draft={draft} onChange={onDraftChange} showApply={false} />
        )}
      </ModalBody>
      {/* Once decided, only the record shows, so the footer goes. */}
      {!decision && (
        <ModalFooter>
          <Button kind="secondary" onClick={onClose}>
            Cancel
          </Button>
          <ApplyButton draft={draft} onApply={onApply} />
        </ModalFooter>
      )}
    </ComposedModal>
  );
}

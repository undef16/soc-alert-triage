"use client";

import { Button, Checkbox, Dropdown, FormGroup, Stack, TextInput } from "@carbon/react";
import {
  CHOICE_CAPTIONS,
  CHOICES,
  KIND,
  canApply,
  type Choice,
  type Draft,
} from "./triage-state";

// Action form (HANDOVER §1 action form + §2 actions). The analyst picks an
// action, ticks "I reviewed the evidence" and applies it. Rendered in the
// detail panel and inside the linked-alerts modal with a different idPrefix
// (HANDOVER §2); the modal copy sets showApply={false} so the modal footer
// owns the single primary action.
export interface ActionControlsProps {
  idPrefix: string;
  draft: Draft;
  onDraftChange: (draft: Draft) => void;
  onApply: () => void;
  showApply?: boolean;
  // Subset of CHOICES offered by the dropdown. A no-response alert passes
  // ["Reject"] only: Accept would record "Recommended action approved" with
  // no recommendation existing (HANDOVER §8/ADR-07). Defaults to CHOICES.
  choices?: Choice[];
}

export default function ActionControls({
  idPrefix,
  draft,
  onDraftChange,
  onApply,
  showApply = true,
  choices = CHOICES,
}: ActionControlsProps) {
  const items = choices.map((choice) => ({ id: choice, text: choice }));
  const selectedItem =
    draft.choice === null
      ? null
      : (items.find((item) => item.id === draft.choice) ?? null);
  const kind = draft.choice === null ? "primary" : KIND[draft.choice];
  const label = draft.choice ?? "Apply";

  return (
    <FormGroup legendText="Your decision">
      <Stack gap={5}>
        <Dropdown
          id={`${idPrefix}-action`}
          titleText="Action"
          label="Choose an action"
          items={items}
          itemToString={(item) => (item ? item.text : "")}
          selectedItem={selectedItem}
          onChange={(data: { selectedItem: { id: Choice; text: string } | null }) =>
            onDraftChange({
              ...draft,
              choice: data.selectedItem?.id ?? null,
            })
          }
          autoAlign
          helperText={
            draft.choice === null ? undefined : CHOICE_CAPTIONS[draft.choice]
          }
        />
        {draft.choice === "Modify" && (
          <TextInput
            id={`${idPrefix}-custom`}
            labelText="Custom action"
            value={draft.customText}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
              onDraftChange({ ...draft, customText: event.target.value })
            }
          />
        )}
        <Checkbox
          id={`${idPrefix}-review`}
          labelText="I reviewed the evidence"
          checked={draft.ticked}
          onChange={(_event: unknown, data: { checked: boolean }) =>
            onDraftChange({ ...draft, ticked: data.checked })
          }
        />
        {showApply && (
          <div>
            <Button kind={kind} disabled={!canApply(draft)} onClick={onApply}>
              {label}
            </Button>
          </div>
        )}
      </Stack>
    </FormGroup>
  );
}

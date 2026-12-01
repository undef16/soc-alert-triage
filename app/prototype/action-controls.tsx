import { Button, Checkbox, Dropdown, FormGroup, Stack, TextInput } from "@carbon/react";
import { CAPTION, CHOICES, canApply, type Choice, type ChoiceItem, type Draft } from "./triage-state";

// Carbon's Dropdown types omit null, but the control accepts it for "nothing chosen".
const NOTHING_CHOSEN = null as unknown as ChoiceItem;

// The apply button names the chosen action and takes its Carbon kind. Nothing chosen: "Apply", disabled.
const KIND: Record<Choice, "primary" | "tertiary" | "danger"> = {
  accept: "primary",
  modify: "tertiary",
  reject: "danger",
};

export function ApplyButton({ draft, onApply }: { draft: Draft; onApply?: () => void }) {
  const choice = draft.choice;
  return (
    <Button kind={choice ? KIND[choice] : "primary"} disabled={!canApply(draft)} onClick={onApply}>
      {choice ? CHOICES.find((c) => c.id === choice)?.label : "Apply"}
    </Button>
  );
}

// One form area: the action with its caption as helper text, the custom action (Modify only),
// the tick and, in the panel, Apply. The linked-alerts modal puts Apply in its footer (showApply = false).
export function ActionControls({
  idPrefix,
  draft,
  onChange,
  showApply,
  onApply,
}: {
  idPrefix: string;
  draft: Draft;
  onChange: (draft: Draft) => void;
  showApply: boolean;
  onApply?: () => void;
}) {
  return (
    <FormGroup legendText="Your decision" className="proto-form">
      <Stack gap={5}>
        <Dropdown<ChoiceItem>
          id={`${idPrefix}-action`}
          titleText="Action"
          label="Choose your action"
          helperText={draft.choice ? CAPTION[draft.choice] : undefined}
          items={CHOICES}
          itemToString={(item) => item?.label ?? ""}
          selectedItem={CHOICES.find((c) => c.id === draft.choice) ?? NOTHING_CHOSEN}
          onChange={({ selectedItem }) => onChange({ ...draft, choice: selectedItem?.id ?? null })}
          autoAlign
        />
        {draft.choice === "modify" && (
          <TextInput
            id={`${idPrefix}-custom`}
            labelText="Custom action"
            placeholder="Your own action"
            value={draft.custom}
            onChange={(e) => onChange({ ...draft, custom: e.target.value })}
          />
        )}
        <Checkbox
          id={`${idPrefix}-reviewed`}
          labelText="I reviewed the evidence"
          checked={draft.ticked}
          onChange={(_, { checked }) => onChange({ ...draft, ticked: checked })}
        />
        {showApply && (
          <div>
            <ApplyButton draft={draft} onApply={onApply} />
          </div>
        )}
      </Stack>
    </FormGroup>
  );
}

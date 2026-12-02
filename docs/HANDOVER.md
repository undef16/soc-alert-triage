# Handover: /prototype

Draft v0, AI-assisted, pending security expert review.

This file is the handover for `/prototype`, concept C v3.1 built on IBM Carbon (ADR-06, ADR-05). A developer and their AI agent should be able to build a new screen in the same UX from this file alone.

- **Source of truth:** the code in `app/prototype/`. Every rule below points to a file. Where the code has no clear rule, the text says `[MISSING: ...]`. Nothing is invented.
- **Carbon:** `@carbon/react` ^1.120.0 and `@carbon/styles` ^1.120.0 (`package.json`). Official docs: https://carbondesignsystem.com
- **Out of scope:** the `/concepts` wireframe pages, the home page and the journal. They are working and site pages, not part of the handover.
- **Data in the prototype:** recorded AI responses and fake wireframe data only. State is in memory and resets on reload (`app/prototype/page.tsx`, `triage-app.tsx`).

Files in `app/prototype/`:

| File | Role |
|---|---|
| `layout.tsx` | Loads Carbon's ready CSS and `prototype.css`. No site header. |
| `page.tsx`, `prototype-data.ts` | Server side: loads alerts, recorded responses and fake extras. |
| `triage-app.tsx` | Frame: theme, header, queue tabs, panels, footer, state. |
| `alert-list.tsx` | Severity filter, sort toolbar, list rows. |
| `alert-detail.tsx` | Case file (detail panel), decision record, empty and error states. |
| `action-controls.tsx` | Action form and the apply button. |
| `linked-alerts-modal.tsx` | Linked alerts modal. |
| `triage-state.ts` | Shared rules: choices, sort, tag types, apply gate. |
| `prototype.css` | Layout, tokens, type roles, the allowed Carbon overrides. |

## 1. Component map

Everything comes from `@carbon/react` unless the table says "custom layout".

| UI element | Carbon component | Kind / props we use | File |
|---|---|---|---|
| Theme | `Theme` | `theme="white"`, class `proto-app`. Carbon's ready CSS defines color tokens only inside a theme class, so the whole app sits in it. | `triage-app.tsx` |
| App header | `Header`, `HeaderName` | `aria-label="SOC Alert Triage"`, `prefix="SOC"`, `href="/prototype"`. No nav, no header actions. | `triage-app.tsx` |
| Queue tabs (Needs review / Done) | `Tabs`, `TabList`, `Tab`, `TabPanels`, `TabPanel` | `TabList contained fullWidth`. Label is the name and the count: "Needs review 7". Controlled with `selectedIndex`. Switching tabs clears the severity filter. Only the active panel renders its list. | `triage-app.tsx` |
| Alert list | `ContainedList`, `ContainedListItem` | `kind="on-page"`, `aria-label` names the tab. A row is three lines: severity tag, time and result on one line, then the title, then "N linked". Selection is custom CSS, because the item has no selected state (see "Allowed overrides"). | `alert-list.tsx`, `prototype.css` |
| Severity filter | `OperationalTag` (unselected), `DismissibleTag` (selected), `Button` | Unselected: `OperationalTag` in the severity tag type. Selected: `DismissibleTag type="high-contrast"`, its X clears the filter. Also a `Button kind="ghost" size="sm"` "Clear filter". Text is "Severity N", counts are inside the active tab. Wrapper `role="group"`. | `alert-list.tsx` |
| Sort | `Dropdown` | `type="inline" size="sm"`, `titleText="Sort by"`. Items: Severity, Newest first, Oldest first. Count of alerts sits on the left in a helper text. | `alert-list.tsx`, `triage-state.ts` |
| Severity tags | `Tag` | Critical `red`, High `magenta`, Medium `purple`, Low `blue`. `size="sm"` in the list, default size in the detail header. Carbon tags have no orange or yellow. | `triage-state.ts` (`SEVERITY_TAG`) |
| Status and result tags | `Tag` | "AI ready" `teal`. "Needs review" `high-contrast`. Accepted and Modified `green` with a ✓. Rejected `warm-gray` with a ✗. No response: `outline`. Recorded response label: `cool-gray`. The mark is `aria-hidden`, the word always shows. | `triage-state.ts`, `alert-list.tsx`, `alert-detail.tsx` |
| Case file (detail panel) | **Custom layout** | An `article` with a header and five sections in a fixed order (see section 3). Built from `Stack`, the local `Section` and `Field` helpers and Carbon type tokens. Why custom: Carbon has no case file pattern (`core/design-system.md`). | `alert-detail.tsx`, `prototype.css` |
| Section and field spacing | `Stack` | `gap={3}` between items in a section. `gap={5}` inside the action form and between groups in "View more". | `alert-detail.tsx`, `action-controls.tsx` |
| Accordion ("View more") | `Accordion`, `AccordionItem` | `align="start" size="sm"`. One item. Title toggles "View more" and "Show less". Controlled: `open` and `onHeadingClick`. Opens in place, inside the panel. | `alert-detail.tsx` |
| Notification | `InlineNotification` | `kind="error" lowContrast hideCloseButton`, title "No recorded response", subtitle is the reason. The only notification in v0. | `alert-detail.tsx` |
| Empty detail panel | `Tile` | Centered text, `min-height: 60vh`. | `alert-detail.tsx`, `prototype.css` |
| Decision record (replaces the done strip) | `Tile`, `Tag`, `Stack` | Replaces the action form after Apply. Shows the result tag, "Moved to Done" while the Needs review tab is open, the approved or rejected action, the tick and the time. | `alert-detail.tsx` |
| Action form | `FormGroup`, `Dropdown`, `TextInput`, `Checkbox`, `Stack` | `FormGroup legendText="Your decision"`. `Dropdown` titled "Action", `autoAlign`, the caption of the chosen action as helper text. `TextInput` "Custom action" shows for Modify only. `Checkbox` "I reviewed the evidence". | `action-controls.tsx` |
| Action button | `Button` | Kind follows the chosen action. See section 2. | `action-controls.tsx` |
| Other buttons | `Button` | `kind="ghost" size="sm"` for "View all" and "Clear filter". `kind="secondary"` for "Cancel" in the modal footer. | `alert-detail.tsx`, `alert-list.tsx`, `linked-alerts-modal.tsx` |
| Modal (linked alerts) | `ComposedModal`, `ModalHeader`, `ModalBody`, `ModalFooter`, `Table` family | `size="lg"`. `Table size="sm" useZebraStyles={false}` with `aria-label`. `ComposedModal`, not `Modal`, because `Modal`'s primary button can only be primary or danger, and our button follows the chosen action. Once the alert is decided, the footer goes and only the record shows. | `linked-alerts-modal.tsx` |

**Done strip:** the concept had a "done strip" block with no Carbon pattern. In the prototype it is replaced by the Done tab (queue tabs row) and the decision record (`Tile`). Only the case file stays a custom layout.

**Origin marks:** a value that does not come from the alert or a recorded response says where it came from, in helper text: `[fake]`, `(payload)` or `(derived)` (`OriginMark` in `alert-detail.tsx`). The modal uses `[fake]` the same way, with the class `proto-origin`. [MISSING: one class for this. The panel uses `proto-helper`, the modal uses `proto-origin`.]

**Icons:** none are used. The ✓ and ✗ marks are text. [MISSING: an icon rule.]

## 2. Actions

The AI only suggests. The analyst picks an action, ticks "I reviewed the evidence" and applies it (`triage-app.tsx`, `triage-state.ts`).

| Choice | Button label | Carbon kind | Caption under the action dropdown |
|---|---|---|---|
| Accept | Accept | `primary` | Approves the recommended action. The alert moves to Done. |
| Modify | Modify | `tertiary` | Approves your custom action instead. The alert moves to Done. |
| Reject | Reject | `danger` | No action is approved. The alert moves to Done. |
| Nothing chosen | Apply | `primary`, disabled | none |

Rules, all in `action-controls.tsx` and `triage-state.ts`:

- **Name the action.** The button label is the chosen action, never a generic "Submit" or "OK". "Apply" shows only while nothing is chosen.
- **Kind follows the action.** The map is `KIND` in `action-controls.tsx`. Do not set the kind anywhere else.
- **Apply gate.** `canApply`: an action is chosen and the box is ticked. Modify also needs non-empty custom text. Until then the button is disabled.
- **Defaults.** An "AI ready" alert starts with Accept chosen. Every other alert starts with nothing chosen (`initialDraft`). The tick always starts unticked.
- **Dropdown order.** Accept, Reject, Modify (`CHOICES`).
- **After Apply.** The alert leaves "Needs review" at once and stays selected. The form is replaced by the decision record.
- **One primary action per view.** Every other button is `ghost` or `secondary`. While a modal is open, the modal owns the primary action. Example: the apply button exists in the detail panel and in the modal footer. With the linked alerts modal open, the modal's apply button is the one in use and the panel's sits under the overlay. The modal form is rendered with `showApply={false}` so it has no second apply button.
- **Unique ids.** The panel form and the modal form use the same component with different `idPrefix` values (`panel-<id>`, `modal-<id>`). A new form needs its own prefix.

## 3. Layout

`/prototype` is a full-width app with its own Carbon header. There is no site header and no max-width page container. A new screen follows the same full-width app layout.

**Frame** (`triage-app.tsx`, `prototype.css`):

- `Header` is Carbon's fixed header, `3rem` tall.
- `.proto-main` is `position: fixed` with `inset: 3rem 0 0 0`, a flex column on `--cds-background`. It holds the panels and a footer.
- `.proto-panels` fills the height (`flex: 1; min-height: 0`) and holds two panels side by side.
- The page itself does not scroll. Each panel scrolls on its own (`overflow-y: auto`).

**Panels:**

| Panel | Rules | File |
|---|---|---|
| List (`nav`, `aria-label="Alert queue"`) | Fixed `26rem` (`flex: 0 0 26rem`). On `--cds-layer-01`. `1px` right border in `--cds-border-strong-01`. Holds the queue tabs, the severity filter, the toolbar and the list. | `prototype.css` |
| Detail | Takes the rest (`flex: 1; min-width: 0`). On `--cds-background`. Padding `spacing-07`. | `prototype.css` |
| Footer | One quiet line. Padding `spacing-03` and `spacing-05`. `1px` top border in `--cds-border-subtle-01`. On `--cds-layer-01`. Text in helper-text-01. | `prototype.css` |

**Widths inside the detail panel** are content measures, not page containers: the case file is at most `56rem` (`.proto-detail-content`) and the action form at most `32rem` (`.proto-form-area`).

**Case file structure** (`alert-detail.tsx`), in this order:

1. Header: severity tag, title (`ID: title`), then time, status tag and the recorded-response tag.
2. Alert details: a field grid of Source, Classification, Confidence, then Summary.
3. What happened: count, source and window, the first two evidence fields, "View more".
4. Context: raises or lowers items.
5. Linked alerts: summary, ids, "View all" opens the modal.
6. Recommendations: recommended action, detail, review reasons, other measures, then the action form or the decision record. The decision is always the last thing in the panel.

Each section has a divider and a heading. The header has a stronger divider than the sections. The last section has no bottom border. Read-only values use `Field`: a label above body text. The field grid is `repeat(auto-fit, minmax(10rem, 1fr))`.

**List rows:** three lines, `spacing-05` padding. A long title wraps. Carbon's one-line default is overridden for this (see "Allowed overrides").

**Modal:** `ComposedModal size="lg"`. Order in the body: why linked, the table, then "Decide <id>" with the action form. Footer: Cancel, then the apply button.

**Small widths:** Desktop only in v0. No small-width rule.

## 4. Spacing

Carbon's ready CSS ships spacing tokens only for Sass, so `.proto-app` in `prototype.css` defines `--cds-spacing-01` to `--cds-spacing-09` with Carbon's own values (from `@carbon/layout`). A new screen must sit inside `.proto-app` or the tokens do not resolve. Use only `var(--cds-spacing-NN)` for padding, margin and gap.

| Token | Value | Where it is used |
|---|---|---|
| `spacing-02` | 0.25rem | label bottom margin, "N linked" top margin, gap between bullet items |
| `spacing-03` | 0.5rem | gaps between tags and inline items, row title top margin, toolbar gap and bottom padding, footer vertical padding, subheading bottom margin, `Stack gap={3}` |
| `spacing-05` | 1rem | severity filter padding, row padding, section heading bottom margin, field grid row gap, form area top margin, modal intro margin, toolbar and footer side padding, `Stack gap={5}` |
| `spacing-06` | 1.5rem | detail header bottom padding, section bottom padding, bullet indent |
| `spacing-07` | 2rem | detail panel padding, section top padding, field grid column gap, modal "Decide" top margin |
| `spacing-01`, `04`, `08`, `09` | | defined, not used in v0 |

`Stack gap={n}` maps to `spacing-0n`. Only 3 and 5 are used. [MISSING: a rule for any other `Stack` gap, and for spacing tokens above `spacing-09`.]

To add a token that is not defined: copy Carbon's value into the `.proto-app` block and say where it comes from, as the existing comment does.

## 5. Type

Carbon's ready CSS has no type classes, so `prototype.css` maps Carbon type tokens to roles. The six token sets are defined in `.proto-app`, with Carbon's values (from `@carbon/type`). No own font families or sizes.

| Text role | Carbon type token | Class | Used for |
|---|---|---|---|
| Panel title | `heading-03` | `proto-title` | alert title in the detail header (`h2`) |
| Section heading | `heading-02` | `proto-heading` | section titles (`h3`) |
| Sub-heading | `heading-compact-01` | `proto-subheading`, `proto-section__title` | "All alert fields" (`h4`), "Decide <id>" in the modal. Also the weight of the selected row title. |
| Body | `body-01` | `proto-body`, `proto-list-bullets`, `proto-row__title` | values, sentences, list row title |
| Field label | `label-01`, color `--cds-text-secondary` | `proto-label` | label above a field, time in the detail header |
| Helper | `helper-text-01`, color `--cds-text-helper` | `proto-helper`, `proto-origin` | counts, times in the list, origin marks, footer text |

Text inside Carbon components (buttons, tabs, tags, inputs) uses Carbon's own type and is not touched. [MISSING: type roles beyond these six, for example a code or monospace role.]

## 6. Color and theme

- **Theme:** `white`, set once on `Theme` in `triage-app.tsx`. [MISSING: any other theme, including dark.]
- **Tokens only.** `prototype.css` has no hex, `rgb` or own color, and no inline styles. Color comes from Carbon components or from `var(--cds-*)`.
- **Tokens in use** (`prototype.css`):

| Token | Used for |
|---|---|
| `--cds-background` | app frame and detail panel |
| `--cds-layer-01` | list panel and footer |
| `--cds-layer-selected-01`, `--cds-layer-selected-hover-01` | selected list row and its hover |
| `--cds-border-strong-01` | divider between panels, detail header bottom border |
| `--cds-border-subtle-01` | section dividers, toolbar and footer borders |
| `--cds-border-interactive` | accent bar on the selected row |
| `--cds-text-primary`, `--cds-text-secondary`, `--cds-text-helper` | text roles in section 5 |

- **Meaning by color** lives in tag types, in `triage-state.ts`: severity (`SEVERITY_TAG`) and result (`RESULT_TAG`) use different colors on purpose. The tag types for status and recorded response are listed in section 1. Color is never the only signal: a result tag carries a word and a mark.

## 7. States

| State | What the user sees | File |
|---|---|---|
| Nothing selected | `Tile` with "Select an alert to see what happened, the evidence and the recommendation." | `alert-detail.tsx` |
| Empty list (also after a filter) | "No alerts in this view." in body text | `alert-list.tsx` |
| Empty case file parts | "No context data for this alert.", "None.", "No linked alerts.", "None for this alert.", review reasons "None" | `alert-detail.tsx` |
| Error: no recorded response | List row: `Tag type="outline"` "No recorded response", sorted last. Detail: `InlineNotification kind="error"` with title "No recorded response" and the reason, or "unknown reason". No result is invented (ADR-07). | `alert-list.tsx`, `alert-detail.tsx`, `prototype-data.ts` |
| Recorded response | Detail header carries `Tag type="cool-gray"` "Recorded response (fallback)" whenever a result is shown. The footer says "Prototype. Recorded AI responses only." (ADR-07) | `alert-detail.tsx`, `triage-app.tsx` |
| Decided | Row shows the result tag. Detail shows the decision record. While on "Needs review", "Moved to Done" shows. | `alert-list.tsx`, `alert-detail.tsx` |
| Apply not allowed | Apply button disabled until the apply gate in section 2 passes | `action-controls.tsx` |
| View more | Accordion open or closed. Resets to closed when another alert is selected. | `triage-app.tsx` |

Other rules from the code:

- The severity filter resets when the tab changes. Sort stays (`triage-app.tsx`).
- Sort works inside the active tab and the filter. "Severity" means highest first, then oldest first. Alerts with no response go last (`sortAlerts` in `triage-state.ts`).
- Fake context values carry an origin mark (section 1).

Gaps:

- [MISSING: loading state. Data is loaded on the server at build time (`prototype-data.ts`), so the prototype has none.]
- [MISSING: page-level error, for example when the alert data itself fails to load. Only the per-alert error exists.]
- [MISSING: how a live (non-recorded) response is labelled. The label is written for recorded responses only and does not read `meta.source`.]

## 8. Do and don't for a new screen

**Do**

- Import UI only from `@carbon/react`, and wrap the screen in `Theme` (`triage-app.tsx`).
- Use the full-width app layout from section 3: Carbon `Header`, fixed frame, panels that scroll on their own.
- Style with classes in `prototype.css` that use only `var(--cds-*)` tokens. Add a class there for each new layout need.
- Use the type roles in section 5 and the spacing tokens in section 4. Copy Carbon's value into `.proto-app` if a token is missing, and comment where it comes from.
- Name each action button after the action, and take the kind from `KIND` (section 2).
- Keep the human in control: the AI only suggests, and every recommended action needs a tick and a click (`CLAUDE.md` rule 6, `triage-state.ts`).
- Show where non-source data comes from (`[fake]`, `(payload)`, `(derived)`).
- Call only the AI adapter, never a provider SDK, from UI code (`CLAUDE.md`, ADR-07). The prototype reads recorded responses on the server (`prototype-data.ts`).
- Use `ComposedModal` when the footer button must change kind (`linked-alerts-modal.tsx`).
- Give every form its own `idPrefix`, and give lists, groups and regions an `aria-label` (see `alert-list.tsx`, `triage-app.tsx`). Keep the visually hidden "Selected." text on the selected row.
- Pair a color with a word or a mark.
- Use synthetic data only (`CLAUDE.md` rule 1).

**Don't**

- Use Tailwind, inline styles, hex colors, own fonts or own font sizes (`layout.tsx`, `prototype.css`).
- Build a custom component where Carbon has one. The case file is the only custom layout.
- Set a button kind by hand where the action decides it, or have two primary actions at once (section 2).
- Show an invented result when the response is missing. Show the typed error (ADR-07).
- Use `Modal` for a footer button that changes kind.
- Apply a page container or the site header to the app (section 3).
- Add another Carbon override beyond the list below without logging it.

### Allowed overrides of Carbon internals

These are the only places `prototype.css` reaches into Carbon's own class names. **All are fragile on upgrade.** After any `@carbon/react` or `@carbon/styles` update, check each one in the browser. If Carbon renames a class, the override silently stops working.

| Override | Selector in `prototype.css` | Why |
|---|---|---|
| Wrapping rows and row padding | `.proto-row .cds--contained-list-item__content` | The contained list item is one line by default. Rows here are three lines. |
| Selected row state | `.proto-row.proto-row--selected .cds--contained-list-item__content` and its `:not(:disabled):hover` | Carbon's contained list item has no selected state. |
| Sort menu anchoring | `.proto-toolbar .cds--dropdown--inline .cds--list-box__menu` | The inline dropdown menu is at least 18rem wide and ran past the list panel. It is anchored to the right edge. |
| Tag margin | `.cds--tag { margin: 0 }` inside `.proto-row__meta`, `.proto-row__top > .cds--tag` and `.proto-inline` | Tags sit in flex rows that already use `gap`. |

Also fragile on upgrade: the spacing and type token values in `.proto-app` are copies of Carbon's values, not imports. Compare them with `@carbon/layout` and `@carbon/type` after an upgrade. `alert-list.tsx` also uses Carbon's `cds--visually-hidden` utility class.

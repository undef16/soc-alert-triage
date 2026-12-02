# Design system

Draft v0, AI-assisted, pending security expert review.

- **Name and version:** IBM Carbon Design System, packages `@carbon/react` ^1.120.0 and `@carbon/styles` ^1.120.0 (ADR-01, `package.json`). Carbon is the only styling system (ADR-06, closed).
- **Source:** the `@carbon/react` package. Official docs: https://carbondesignsystem.com
- **Tokens:** spacing and type tokens are defined in `app/prototype/prototype.css` (block `.proto-app`). Color tokens come from the Carbon theme class. Rules and usage: `docs/HANDOVER.md` sections 4 (spacing), 5 (type) and 6 (color and theme).
- **Allowed components:** the component map in `docs/HANDOVER.md` section 1. It is the one list. It is not copied here.
- **Key patterns for this product:** data tables, statuses and badges (ADR-01). Trust and explainability patterns (AI evidence, confidence, review flags) are designed after the working screens show what is needed (ADR-04). A recorded response is labelled so it is never mistaken for a live verdict, and a failed triage shows a typed error, never an invented result (ADR-07). How the prototype does both: `docs/HANDOVER.md` section 7.
- **Pattern names for wireframe labels (provisional, taken from concept labels):** button, checkbox, data table, header, inline notification, modal, side nav, side panel, structured list, tag. Two blocks had no matching pattern. The case file stays a custom layout. The done strip is replaced in the prototype by the Done tab and the decision record (`docs/HANDOVER.md` section 1).
- **Do not:** build custom design system components (one-pager); use Tailwind, own colors, own fonts or own spacing in new code. Full Do and Don't list: `docs/HANDOVER.md` section 8.

Skills and agents use only what this file allows.

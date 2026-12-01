import type { Metadata } from "next";
import { ConceptPage } from "../concept-page";

export const metadata: Metadata = {
  title: "Concept C v3.1: Case file with tabs and one action | SOC Alert Triage",
  description:
    "Wireframe concept C v3.1. A revision of C v3: Needs review and Done tabs, a severity bar inside the tab, text that wraps instead of being cut, and one action dropdown with Apply.",
};

export default function Page() {
  return <ConceptPage id="C31" />;
}

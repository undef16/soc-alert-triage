import type { Metadata } from "next";
import { ConceptPage } from "../concept-page";

export const metadata: Metadata = {
  title: "Concept C v3: Case file with severity bar | SOC Alert Triage",
  description:
    "Wireframe concept C v3. A revision of C v2.1: a severity summary bar and status segments over the list, a sectioned detail panel with linked alerts and context, and Accept, Modify or Reject.",
};

export default function Page() {
  return <ConceptPage id="C3" />;
}

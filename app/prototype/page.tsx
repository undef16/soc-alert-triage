import type { Metadata } from "next";
import { loadPrototypeAlerts } from "./prototype-data";
import { TriageApp } from "./triage-app";

export const metadata: Metadata = {
  title: "Prototype: alert triage | SOC Alert Triage",
  description:
    "Working prototype built from concept C v3.1 on IBM Carbon. Recorded AI responses and fake wireframe data only. State resets on reload.",
};

export default async function PrototypePage() {
  const alerts = await loadPrototypeAlerts();
  return <TriageApp alerts={alerts} />;
}

import { Theme } from "@carbon/react";
import "@carbon/styles/css/styles.css";
import "./triage.css";

// Per-route Carbon shell (HANDOVER §1 Theme, §3 frame; research R6).
// The root app/layout.tsx loads no global CSS, so Carbon arrives here.
// White theme only (Q5). The triage-app class scopes the token copies.
export default function TriageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Theme theme="white" className="triage-app">
      {children}
    </Theme>
  );
}

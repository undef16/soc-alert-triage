// Project home. Carbon only (ADR-06): Carbon's ready CSS and a small layout file. No Tailwind.
import "@carbon/styles/css/styles.css";
import "./home.css";
import { ClickableTile, Stack, Theme } from "@carbon/react";
import { SiteHeader } from "./_components/site-header";

const sections = [
  { href: "/prototype", title: "Prototype", summary: "The working triage flow." },
  { href: "/concepts", title: "Concepts", summary: "The wireframe concepts and how they changed." },
  { href: "/journal", title: "Build journal", summary: "How it was built, day by day." },
];

export default function Home() {
  return (
    <Theme theme="white" className="home-page">
      <SiteHeader />
      <main className="home-main">
        <Stack gap={7}>
          <Stack gap={4}>
            <h1 className="home-title">SOC Alert Triage</h1>
            <p className="home-lead">
              A learning prototype: an AI-assisted alert triage flow, from expert findings to a working
              prototype on Carbon.
            </p>
          </Stack>
          <nav aria-label="Project sections">
            <ul className="home-links">
              {sections.map((section) => (
                <li key={section.href}>
                  {/* Plain anchor (full page load), so Carbon's global CSS does not carry into older pages. */}
                  <ClickableTile href={section.href}>
                    <h2 className="home-link-title">{section.title}</h2>
                    <p className="home-link-summary">{section.summary}</p>
                  </ClickableTile>
                </li>
              ))}
            </ul>
          </nav>
        </Stack>
      </main>
      <footer className="home-footer">
        Prototype. Recorded AI responses only. Fake data. Labels and review rules: draft v0, pending
        security review.
      </footer>
    </Theme>
  );
}

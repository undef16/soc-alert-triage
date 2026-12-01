// Tailwind's base reset loads here, not in the root layout, so /prototype stays Tailwind-free (ADR-06).
// This page was built on the reset and keeps it until the old pages are cleaned up.
import "../globals.css";
import { SiteHeader } from "../_components/site-header";

// The shared header sits in the layout, so the index and every concept page get it.
export default function Layout({ children }: LayoutProps<"/concepts">) {
  return (
    <>
      {/* <SiteHeader /> */}
      {children}
    </>
  );
}

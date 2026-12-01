// Tailwind's base reset loads here, not in the root layout, so /prototype stays Tailwind-free (ADR-06).
// This page was built on the reset and keeps it until the old pages are cleaned up.
import "../globals.css";

export default function Layout({ children }: LayoutProps<"/concepts-test">) {
  return children;
}

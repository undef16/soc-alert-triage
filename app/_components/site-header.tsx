import { Inter } from "next/font/google";
import "./site-header.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });

// Shared top bar for the home page, /concepts and /journal. /prototype keeps its own Carbon header.
// Sets its own font and sizes so it looks the same on Carbon, Tailwind-reset and plain pages.
export function SiteHeader() {
  return (
    <header className={`${inter.className} site-header`}>
      <div className="site-header-inner">
        <a href="https://soc-alert-triage.vercel.app" className="site-header-link">
          <span className="site-header-brand">Yuri Moshayev</span>
          </a>
        <a href="https://yuri-moshayev.vercel.app/" className="site-header-link">
          Portfolio
        </a>
      </div>
    </header>
  );
}

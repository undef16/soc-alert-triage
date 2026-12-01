import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

// No global CSS here. Older pages load Tailwind in their own layout, /prototype loads Carbon (ADR-06).

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SOC Alert Triage | Learning Prototype",
  description: "AI copilot for SOC alert triage. Synthetic data only.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      {/* Browser extensions add attributes to body before hydration, which shows a dev-only warning. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

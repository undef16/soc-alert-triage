import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Fallback files are read by name at runtime, so file tracing cannot see them.
  outputFileTracingIncludes: {
    "/api/triage": ["./data/fallback/**/*"],
    // The prototype page is cached and may be re-rendered on the server, so it needs its data files too.
    "/prototype": ["./data/fallback/**/*", "./data/alerts/eval-set.json", "./data/wireframe/**/*"],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      // Tailwind runs only on our own CSS files that import it (app/globals.css),
      // never on Carbon's CSS or /prototype (ADR-06).
      "*.css": {
        condition: {
          all: [{ not: "foreign" }, { content: /@import\s+["']tailwindcss["']/ }],
        },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

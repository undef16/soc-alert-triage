import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import type { Severity } from "../../lib/schemas";
import { RANKED, type ListRow } from "./concepts-data";

// Wireframe-only data for C v3. Kept apart from the eval set so eval labels and rules stay untouched.
const Origin = z.enum(["fake", "payload", "derived"]);

const LinkedAlert = z.strictObject({
  id: z.string(),
  source: z.string(),
  timestamp: z.string(),
  title: z.string(),
  reason: z.string(),
  fake: z.literal(true),
});

const Extras = z.strictObject({
  note: z.string(),
  linked: z.record(z.string(), z.strictObject({ summary: z.string(), alerts: z.array(LinkedAlert).min(1) })),
  detail: z.record(
    z.string(),
    z.strictObject({
      count: z.strictObject({ text: z.string(), origin: Origin }),
      window: z.strictObject({ text: z.string(), origin: Origin }),
      context: z.array(z.strictObject({ effect: z.enum(["raises", "lowers"]), text: z.string(), origin: Origin })),
      other_measures: z.array(z.strictObject({ text: z.string(), fake: z.literal(true) })),
    }),
  ),
});

export type Origin = z.infer<typeof Origin>;
export type LinkedGroup = z.infer<typeof Extras>["linked"][string];
export type DetailExtras = z.infer<typeof Extras>["detail"][string];

const extras = Extras.parse(
  JSON.parse(readFileSync(path.join(process.cwd(), "data", "wireframe", "c-v3-extras.json"), "utf8")),
);

// A typo in an alert id should fail the build, not draw an empty section.
const known = new Set(RANKED.map((r) => r.id));
for (const id of [...Object.keys(extras.linked), ...Object.keys(extras.detail)]) {
  if (!known.has(id)) throw new Error(`c-v3-extras.json: ${id} is not in the eval set`);
}

export const LINKED: Record<string, LinkedGroup | undefined> = extras.linked;

export function detailExtras(id: string): DetailExtras {
  const d = extras.detail[id];
  if (!d) throw new Error(`c-v3-extras.json: no detail for ${id}`);
  return d;
}

export const linkCount = (id: string) => LINKED[id]?.alerts.length ?? 0;

export const SEVERITIES: Severity[] = ["Critical", "High", "Medium", "Low"];
const RANK: Record<Severity, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

// C v3 drops the review-first rank: severity is the main sort, then oldest first.
export const BY_SEVERITY: ListRow[] = [...RANKED].sort(
  (a, b) => RANK[a.severity] - RANK[b.severity] || a.timestamp.localeCompare(b.timestamp),
);

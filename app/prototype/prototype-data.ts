import { readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { readFallback } from "../../lib/ai/providers/fallback";
import { EvalSetSchema, type Severity, type TriageResult } from "../../lib/schemas";

// Server only. Loads everything the prototype shows, once, at build time.
// AI output comes only from recorded responses (data/fallback/), never from a live call.

const Origin = z.enum(["fake", "payload", "derived"]);

// Same file and shape as concept C v3.1 (data/wireframe/c-v3-extras.json). Every value is marked.
const ExtrasSchema = z.strictObject({
  note: z.string(),
  linked: z.record(
    z.string(),
    z.strictObject({
      summary: z.string(),
      alerts: z
        .array(
          z.strictObject({
            id: z.string(),
            source: z.string(),
            timestamp: z.string(),
            title: z.string(),
            reason: z.string(),
            fake: z.literal(true),
          }),
        )
        .min(1),
    }),
  ),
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

type Extras = z.infer<typeof ExtrasSchema>;
export type Origin = z.infer<typeof Origin>;
export type LinkedGroup = Extras["linked"][string];
export type DetailExtras = Extras["detail"][string];

export type PrototypeAlert = {
  id: string;
  source: string;
  timestamp: string;
  title: string;
  payload: [string, string][];
  // null when no valid recorded response exists. The UI shows an error, never an invented result.
  result: TriageResult | null;
  resultError: string | null;
  linked: LinkedGroup | null;
  extras: DetailExtras | null;
};

const SEVERITY_RANK: Record<Severity, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

// Literal paths, so the build traces only these files.
const EVAL_SET = path.join(process.cwd(), "data", "alerts", "eval-set.json");
const EXTRAS = path.join(process.cwd(), "data", "wireframe", "c-v3-extras.json");

export async function loadPrototypeAlerts(): Promise<PrototypeAlert[]> {
  "use cache";
  // Only the raw alerts are used. The eval labels (expected answers) are not shown.
  const cases = EvalSetSchema.parse(JSON.parse(await readFile(EVAL_SET, "utf8")));
  const extras = ExtrasSchema.parse(JSON.parse(await readFile(EXTRAS, "utf8")));

  const alerts = await Promise.all(
    cases.map(async ({ alert }): Promise<PrototypeAlert> => {
      const recorded = await readFallback(alert.id);
      return {
        id: alert.id,
        source: alert.source,
        timestamp: alert.timestamp,
        title: alert.title,
        payload: Object.entries(alert.raw_payload).map(([k, v]) => [k, String(v)]),
        result: recorded.ok ? recorded.result : null,
        resultError: recorded.ok ? null : recorded.reason,
        linked: extras.linked[alert.id] ?? null,
        extras: extras.detail[alert.id] ?? null,
      };
    }),
  );

  // Severity, then oldest first. Alerts with no recorded response go last.
  const rank = (a: PrototypeAlert) => (a.result ? SEVERITY_RANK[a.result.severity] : 4);
  return alerts.sort((a, b) => rank(a) - rank(b) || a.timestamp.localeCompare(b.timestamp));
}

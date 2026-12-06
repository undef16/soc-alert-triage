import fs from "node:fs";
import path from "node:path";
import {
  AlertSchema,
  TriageResultSchema,
  type Alert,
  type TriageResult,
} from "@/lib/schemas";
import TriageApp from "./triage-app";
import { EMPTY_EXTRAS, type FakeExtras } from "./triage-state";

// Build-time data load (HANDOVER §7 gaps, Q6/Q7; research R7/R8).
// Alerts + recorded responses + fake extras are read on the server and passed
// down. No loading state. A failed alert-dataset load renders the detail
// panel error notification with the reason, no retry (Q7). A failed or
// invalid recorded response never invents a result: the alert renders the
// per-alert "No recorded response" error state instead (HANDOVER §7, R3).

export interface TriageData {
  alerts: Alert[];
  responses: Record<string, TriageResult>;
  failures: Record<string, string>;
  extras: FakeExtras;
  loadError: string | null;
}

function readJson(file: string): unknown {
  const full = path.join(process.cwd(), file);
  return JSON.parse(fs.readFileSync(full, "utf8")) as unknown;
}

function failureReason(error: unknown, file: string): string {
  if (error instanceof Error && error.message.length > 0) return error.message;
  return `Could not read ${file}`;
}

function loadTriageData(): TriageData {
  let alerts: Alert[] = [];
  let loadError: string | null = null;
  try {
    const raw = readJson("data/alerts/eval-set.json");
    if (!Array.isArray(raw)) throw new Error("eval-set.json is not an array");
    alerts = raw.map((entry) => {
      const alert = (entry as { alert: unknown }).alert;
      return AlertSchema.parse(alert);
    });
  } catch (error) {
    loadError = failureReason(error, "data/alerts/eval-set.json");
  }

  const responses: Record<string, TriageResult> = {};
  const failures: Record<string, string> = {};
  for (const alert of alerts) {
    const file = `data/fallback/${alert.id}.json`;
    try {
      responses[alert.id] = TriageResultSchema.parse(readJson(file));
    } catch (error) {
      failures[alert.id] = failureReason(error, file);
    }
  }

  let extras: FakeExtras = EMPTY_EXTRAS;
  try {
    const raw = readJson("data/wireframe/c-v3-extras.json") as {
      linked?: FakeExtras["linked"];
      detail?: FakeExtras["detail"];
    };
    extras = { linked: raw.linked ?? {}, detail: raw.detail ?? {} };
  } catch {
    extras = EMPTY_EXTRAS;
  }

  return { alerts, responses, failures, extras, loadError };
}

export default function TriagePage() {
  const data = loadTriageData();
  return <TriageApp data={data} />;
}

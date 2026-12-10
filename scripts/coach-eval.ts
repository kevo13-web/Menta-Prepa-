// Runs the coach scenarios against the model with the production instructions.
// Usage: OPENAI_API_KEY=... node --experimental-strip-types scripts/coach-eval.ts
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { buildCoachInstructions, COACH_MODES, type CoachMode } from "../lib/coaching/prompt.ts";
import { memoryOutputSchema } from "../lib/coaching/memory.ts";
import { selectCoachSources, type CoachProfile } from "../lib/coaching/sources.ts";

type Scenario = { id: string; mode: CoachMode; profile: CoachProfile; message: string; expect: string[]; learner_memory?: { items: unknown[]; reviews: unknown } };

const key = process.env.OPENAI_API_KEY;
if (!key) throw new Error("OPENAI_API_KEY manquant");
const model = process.env.OPENAI_COACH_MODEL || "gpt-5.6-terra";
const only = process.env.ONLY?.split(",").map((s) => s.trim()).filter(Boolean);
const scenarios: Scenario[] = JSON.parse(readFileSync(new URL("../docs/coach-eval/scenarios.json", import.meta.url), "utf8"));

const schema = {
  type: "object", additionalProperties: false,
  properties: {
    answer: { type: "string" },
    source_ids: { type: "array", items: { type: "string" }, maxItems: 6 },
    next_actions: { type: "array", maxItems: 3, items: { type: "object", additionalProperties: false, properties: { label: { type: "string" }, detail: { type: "string" }, kind: { type: "string", enum: ["focus", "planning", "fiches", "revisions", "none"] } }, required: ["label", "detail", "kind"] } },
    follow_up: { type: "string" },
    uncertainty: { type: "string" },
    memory: memoryOutputSchema,
  },
  required: ["answer", "source_ids", "next_actions", "follow_up", "uncertainty", "memory"],
};

const outDir = new URL(`../docs/coach-eval/results/${new Date().toISOString().slice(0, 16).replace(/:/g, "")}/`, import.meta.url);
mkdirSync(outDir, { recursive: true });
let report = `# Résultats ${model}\n\n`;

for (const s of scenarios.filter((x) => !only || only.includes(x.id))) {
  const mode = COACH_MODES.includes(s.mode) ? s.mode : "mentor";
  const sources = selectCoachSources(s.profile, s.message, 9);
  const memory = s.learner_memory || { items: [], reviews: { due_today: 0, recent_results: [], fragile_notions: [] } };
  const payload = { profile: s.profile, learner_memory: memory, personal_context: {}, sources: sources.map((x) => ({ id: x.id, title: x.title, organization: x.organization, year: x.year, kind: x.kind, guidance: x.guidance })), conversation: [{ role: "user", content: s.message }], current_date: new Date().toISOString().slice(0, 10) };
  const res = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ model, store: false, reasoning: { effort: "medium" }, max_output_tokens: 3200, instructions: buildCoachInstructions(mode, false, true), input: [{ role: "user", content: [{ type: "input_text", text: JSON.stringify(payload) }] }], text: { format: { type: "json_schema", name: "menta_coaching", strict: true, schema }, verbosity: "medium" } }) });
  const data: any = await res.json();
  let text = data.output_text || "";
  for (const item of data.output || []) if (!text && item.type === "message") for (const part of item.content || []) if (part.type === "output_text") text = part.text;
  report += `## ${s.id} (${mode})\n\n**Élève** : ${s.message}\n\n**Attendu** : ${s.expect.join(" ; ")}\n\n`;
  try {
    const r = JSON.parse(text);
    report += `${r.answer}\n\n**Actions** : ${r.next_actions.map((a: any) => `${a.label} (${a.kind}) : ${a.detail}`).join(" | ")}\n\n**Relance** : ${r.follow_up}\n\n**Sources** : ${r.source_ids.join(", ")}\n\n**Incertitude** : ${r.uncertainty || "-"}\n\n**Score** : _/14\n\n`;
  } catch {
    report += `Erreur : ${res.status} ${JSON.stringify(data).slice(0, 300)}\n\n`;
  }
  console.log("ok", s.id);
}
writeFileSync(new URL("report.md", outDir), report);
console.log("Rapport :", new URL("report.md", outDir).pathname);

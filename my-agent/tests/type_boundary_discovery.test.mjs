import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { discoverBoundaries } from "../scripts/discover_type_boundaries.mjs";

const TEST_DIR = resolve(fileURLToPath(new URL(".", import.meta.url)));
const ROOT = resolve(TEST_DIR, "..");
const schema = JSON.parse(readFileSync(resolve(ROOT, "knowledge-types/knowledge-unit-schema.json"), "utf8"));

test("discovers distinct type hypotheses without asserting a final type", () => {
  const result = discoverBoundaries(
    "考古学家路易斯·利基在奥杜韦峡谷发现器物。\n勒瓦卢瓦技术是一种制作方法。",
    schema,
  );
  assert.ok(result.signals.some((signal) => signal.type_hypotheses.some(({ type }) => type === "person")));
  assert.ok(result.signals.some((signal) => signal.type_hypotheses.some(({ type }) => type === "place")));
  assert.ok(result.signals.some((signal) => signal.type_hypotheses.some(({ type }) => type === "procedure")));
  assert.ok(result.signals.every((signal) => signal.status === "discovery_signal_only"));
  assert.ok(result.signals.every((signal) => signal.boundary_flags.some(({ code }) => code === "thin-evidence")));
  for (const signal of result.signals) {
    for (const [type, fields] of Object.entries(signal.field_hypotheses)) {
      const allowed = new Set([
        ...schema.types[type].fields,
        ...(schema.types[type].conditional_or_legacy_fields ?? []),
      ]);
      assert.ok(fields.every((field) => allowed.has(field)));
    }
  }
});

test("surfaces work-vs-term and event-vs-process boundary reviews", () => {
  const result = discoverBoundaries("图1：陶罐。\n从游牧到定居的转变持续多个时期。", schema);
  assert.ok(result.signals.some((signal) => signal.boundary_flags.some(({ code }) => code === "work-vs-term")));
  assert.ok(result.signals.some((signal) => signal.boundary_flags.some(({ code }) => code === "event-vs-process")));
});

test("links signals to candidate evidence ranges without approving them", () => {
  const result = discoverBoundaries("奥杜韦峡谷位于材料所述地点。", schema, [
    { id: "place-1", evidence: [{ line_start: 1, line_end: 1 }] },
  ]);
  assert.ok(result.signals.some((signal) => signal.candidate_ids_at_location.includes("place-1")));
  assert.ok(result.signals.every((signal) => signal.status !== "approved_for_drafting"));
});

test("does not produce type signals for empty lines or text without matching cues", () => {
  const result = discoverBoundaries("\n这是没有登记线索的一般叙述。\n", schema);
  assert.equal(result.signals.length, 0);
  assert.equal(result.summary.uncovered_signal_count, 0);
});

test("flags claims and structure nodes without forcing a knowledge-unit type", () => {
  const result = discoverBoundaries("研究问题和核心论点需要另行整理。", schema);
  const signal = result.signals.find((item) => item.rule_id === "structure-or-claim-boundary");
  assert.ok(signal);
  assert.deepEqual(signal.type_hypotheses, []);
  assert.equal(signal.status, "boundary_review_only");
  assert.ok(signal.boundary_flags.some(({ code }) => code === "ku-vs-structure-or-claim"));
});

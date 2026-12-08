#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCHEMA_PATH = resolve(ROOT, "knowledge-types", "knowledge-unit-schema.json");

function fail(message) {
  throw new Error(message);
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    fail(`Cannot read JSON ${path}: ${error.message}`);
  }
}

export function validateManifestData(manifest, sourceText, schema) {
  const errors = [];
  const lines = sourceText.split(/\r?\n/);
  const actualHash = createHash("sha256").update(sourceText, "utf8").digest("hex").toUpperCase();
  const headings = lines
    .map((text, index) => ({ text: text.trim(), line: index + 1 }))
    .filter(({ text }) => /^#{1,6}\s/.test(text));

  if (actualHash !== manifest.source_sha256) {
    errors.push(`source SHA-256 mismatch: expected ${manifest.source_sha256}, got ${actualHash}`);
  }
  if (lines.length !== manifest.source_line_count) {
    errors.push(`source line count mismatch: expected ${manifest.source_line_count}, got ${lines.length}`);
  }
  if (!Array.isArray(manifest.candidates) || manifest.candidates.length === 0) {
    errors.push("candidates must be a non-empty array");
    return errors;
  }

  // 源文里偶有「书影页码被 OCR 识成二级标题」的行（如 ch7 的 `## 11070`），它不是小节，
  // 不能作为 section 边界。允许清单显式声明，但声明必须真的在源文里逐字存在，
  // 否则错一个字符就等于静默关掉这条守卫。
  const nonSectionHeadings = manifest.non_section_headings ?? [];
  if (!Array.isArray(nonSectionHeadings)) {
    errors.push("non_section_headings must be an array when present");
  } else {
    for (const heading of nonSectionHeadings) {
      const found = lines.some((line) => line.trim() === heading);
      if (!found) {
        errors.push(`non_section_headings: ${JSON.stringify(heading)} does not occur in the source`);
      } else if (!/^##\s/.test(heading)) {
        errors.push(`non_section_headings: ${JSON.stringify(heading)} is not a level-2 heading`);
      }
    }
  }
  const nonSection = new Set(nonSectionHeadings);

  const ids = new Set();
  for (const [index, candidate] of manifest.candidates.entries()) {
    const label = `candidate[${index}]`;
    if (!candidate.id || ids.has(candidate.id)) {
      errors.push(`${label}: missing or duplicate id`);
    }
    ids.add(candidate.id);
    if (!["review_required", "approved_for_drafting", "rejected"].includes(candidate.status)) {
      errors.push(`${label}: unsupported status`);
    }

    const type = schema.types?.[candidate.type_candidate];
    if (!type) {
      errors.push(`${label}: unsupported type ${candidate.type_candidate}`);
      continue;
    }

    const allowedFields = new Set([
      ...(type.fields ?? []),
      ...(type.conditional_or_legacy_fields ?? []),
    ]);
    if (!Array.isArray(candidate.field_candidates)) {
      errors.push(`${label}: field_candidates must be an array`);
    } else {
      for (const field of candidate.field_candidates) {
        if (!allowedFields.has(field)) {
          errors.push(`${label}: field ${field} is not registered for ${candidate.type_candidate}`);
        }
      }
    }

    if (!Array.isArray(candidate.evidence) || candidate.evidence.length === 0) {
      errors.push(`${label}: at least one evidence anchor is required`);
      continue;
    }
    for (const [evidenceIndex, evidence] of candidate.evidence.entries()) {
      const evidenceLabel = `${label}.evidence[${evidenceIndex}]`;
      if (
        !Number.isInteger(evidence.line_start) ||
        !Number.isInteger(evidence.line_end) ||
        evidence.line_start < 1 ||
        evidence.line_end < evidence.line_start ||
        evidence.line_end > lines.length
      ) {
        errors.push(`${evidenceLabel}: invalid line range`);
        continue;
      }
      if (typeof evidence.anchor !== "string" || evidence.anchor.length === 0 || evidence.anchor.length > 120) {
        errors.push(`${evidenceLabel}: anchor must contain 1-120 characters`);
        continue;
      }
      const span = lines.slice(evidence.line_start - 1, evidence.line_end).join("\n");
      if (!span.includes(evidence.anchor)) {
        errors.push(`${evidenceLabel}: anchor does not occur in the cited line range`);
      }

      const sectionHeading = [...headings]
        .reverse()
        .find(
          ({ line }) =>
            line <= evidence.line_start &&
            /^##\s/.test(lines[line - 1]) &&
            !nonSection.has(lines[line - 1].trim()),
        );
      if (!sectionHeading || sectionHeading.text !== evidence.section) {
        errors.push(`${evidenceLabel}: section does not match the cited source location`);
      }
    }

    for (const [proposalIndex, proposal] of (candidate.field_proposals ?? []).entries()) {
      const proposalLabel = `${label}.field_proposals[${proposalIndex}]`;
      if (
        !proposal.name ||
        allowedFields.has(proposal.name) ||
        typeof proposal.rationale !== "string" ||
        proposal.rationale.trim().length === 0
      ) {
        errors.push(`${proposalLabel}: proposal must name an unregistered field and explain its rationale`);
      }
    }
  }
  return errors;
}

export function validateManifest(manifestPath) {
  const absoluteManifestPath = resolve(manifestPath);
  const manifest = readJson(absoluteManifestPath);
  const sourcePath = resolve(dirname(absoluteManifestPath), manifest.source_path);
  const sourceText = readFileSync(sourcePath, "utf8");
  const schema = readJson(SCHEMA_PATH);
  const errors = validateManifestData(manifest, sourceText, schema);
  return { errors, candidateCount: manifest.candidates?.length ?? 0, sourcePath };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifestPath = process.argv[2];
  if (!manifestPath) {
    console.error("Usage: node scripts/validate_type_candidates.mjs <candidate-manifest.json>");
    process.exitCode = 2;
  } else {
    try {
      const result = validateManifest(manifestPath);
      if (result.errors.length) {
        for (const error of result.errors) console.error(`ERROR: ${error}`);
        process.exitCode = 1;
      } else {
        console.log(`Validated ${result.candidateCount} type candidates against ${result.sourcePath}`);
      }
    } catch (error) {
      console.error(`ERROR: ${error.message}`);
      process.exitCode = 1;
    }
  }
}

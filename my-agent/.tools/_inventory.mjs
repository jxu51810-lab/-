// 清单 → 磁盘 的反查层。
// 存在的理由：check_coverage / check_pilot / check_status 原先只读清单文件，
// 从不确认卡片是否真的在磁盘上，导致清空 knowledge/units 后仍然全绿。
// 这里只做一件事：把「登记的卡」与「磁盘上的卡」对齐，任何一侧缺失都报错。
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";

export const ROOT = process.cwd();
const norm = (p) => p.replaceAll("\\", "/");

/** 磁盘上真实存在的卡片路径（相对 ROOT，正斜杠），已排序 */
export function listCards() {
  const dir = resolve(ROOT, "knowledge/units");
  const out = [];
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const abs = resolve(d, name);
      if (statSync(abs).isDirectory()) walk(abs);
      else if (name.endsWith(".md") && name !== "README.md") out.push(norm(relative(ROOT, abs)));
    }
  };
  if (existsSync(dir)) walk(dir);
  return out.sort();
}

/** 卡片路径 → ku_id（units/<type>/<slug>） */
export const kuIdOf = (cardPath) => norm(cardPath).replace(/^knowledge\//, "").replace(/\.md$/, "");

function resolveCardPath(link, base) {
  if (link.startsWith("knowledge/")) return norm(link);
  return norm(relative(ROOT, resolve(base, link)));
}

/** 试点 8 张卡登记在 processing/pilot-2026-12-03.md 的表格里，从表里读，不硬编码 */
export function loadPilot(errors) {
  const table = "processing/pilot-2026-12-03.md";
  if (!existsSync(table)) {
    errors.push(`${table}: 试点登记表缺失，无法核对试点卡`);
    return [];
  }
  const base = dirname(resolve(ROOT, table));
  const rows = [];
  for (const line of readFileSync(table, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\|\s*([a-z0-9][a-z0-9-]*)\s*\|\s*\[[^\]]*\]\(([^)]+)\)\s*\|\s*([a-z_]+)\s*\|\s*$/);
    if (!m) continue;
    rows.push({ candidate_id: m[1], card: resolveCardPath(m[2], base), type: m[3], origin: table });
  }
  if (rows.length === 0) errors.push(`${table}: 表格里解析出 0 行试点卡`);
  return rows;
}

export function loadManifest(path, errors) {
  if (!existsSync(path)) return [];
  const data = JSON.parse(readFileSync(path, "utf8"));
  const cards = data.cards ?? [];
  if (typeof data.count === "number" && data.count !== cards.length) {
    errors.push(`${path}: count=${data.count} 与实际 cards=${cards.length} 不符`);
  }
  return cards.map((c) => ({
    ...c,
    card: norm(c.card ?? ""),
    evidence: norm(c.evidence ?? ""),
    origin: path,
  }));
}

/**
 * 全量登记表 + 磁盘核对。
 * 返回 { entries, disk, errors }：errors 里既有「清单互相矛盾」也有「清单与磁盘不符」。
 */
/** 批量清单清单：从 knowledge/batch/ 派生，不写死章号 —— 新增一章不必回来改这里 */
export function manifestPaths() {
  const dir = resolve(ROOT, "knowledge/batch");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name === "manifest.json" || name.endsWith("-manifest.json"))
    .sort()
    .map((name) => `knowledge/batch/${name}`);
}

export function buildInventory() {
  const errors = [];
  const entries = [...loadPilot(errors), ...manifestPaths().flatMap((path) => loadManifest(path, errors))];
  const disk = listCards();
  const registered = new Map();

  for (const e of entries) {
    if (!e.card) {
      errors.push(`${e.origin}: ${e.candidate_id} 未给出卡片路径`);
      continue;
    }
    if (registered.has(e.card)) {
      errors.push(`卡片被重复登记：${e.card}（${registered.get(e.card)} 与 ${e.candidate_id}）`);
    } else {
      registered.set(e.card, e.candidate_id);
    }
    if (!existsSync(resolve(ROOT, e.card))) {
      errors.push(`${e.candidate_id}: 登记的卡片不在磁盘上 -> ${e.card}`);
    }
    if (e.evidence && !existsSync(resolve(ROOT, e.evidence))) {
      errors.push(`${e.candidate_id}: 登记的证据表不在磁盘上 -> ${e.evidence}`);
    }
  }

  for (const c of disk) {
    if (!registered.has(c)) errors.push(`磁盘上的卡片未登记：${c}`);
  }
  if (disk.length === 0) {
    errors.push("knowledge/units 下 0 张卡片：底数为 0 时任何一致性结论都不成立");
  }

  return { entries, disk, errors };
}

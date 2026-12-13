#!/usr/bin/env node
// Build-time content validation (SRS-FR-017). Zero dependencies. Node >= 18.
// Usage: node scripts/validate-content.mjs <manifest.json> [--production]
import { readFileSync, existsSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
const [, , file, ...flags] = process.argv;
const prod = flags.includes("--production");
if (!file) { console.error("usage: validate-content.mjs <manifest.json> [--production]"); process.exit(2); }
const m = JSON.parse(readFileSync(file, "utf8"));
const root = resolve(dirname(file), "../../public");
const errors = [], warns = [];
const err = (s) => errors.push(s), warn = (s) => warns.push(s);
const PLACEHOLDER = /\b(TODO|TBD|FIXME|PLACEHOLDER|LOREM)\b|\[\s*isi[^\]]*\]|—\s*diisi pemilik\s*—/i;

for (const k of ["assets", "zones", "interactions", "memories"]) if (!Array.isArray(m[k])) err(`'${k}' must be an array`);
if (m.schemaVersion !== "1.2") err(`schemaVersion must be "1.2"`);
const ids = new Map();
const reg = (kind, o) => { const key = `${kind}:${o.id}`; if (!o.id) err(`${kind} without id`); else if (ids.has(key)) err(`duplicate ${key}`); else ids.set(key, o); };
const has = (kind, id) => ids.has(`${kind}:${id}`);
(m.assets ?? []).forEach((o) => reg("asset", o)); (m.zones ?? []).forEach((o) => reg("zone", o));
(m.interactions ?? []).forEach((o) => reg("interaction", o)); (m.memories ?? []).forEach((o) => reg("memory", o));

const published = (o) => o.status === "published";
for (const a of m.assets ?? []) {
  if (!published(a) && prod) continue;
  if (a.licenseStatus === "not-cleared" && prod) err(`asset ${a.id}: licenseStatus not-cleared (blocks production)`);
  if (a.path) {
    const resolved = resolve(root, "." + a.path);
    const rel = relative(root, resolved);
    if (rel.startsWith("..") || rel.includes(":")) {
      err(`asset ${a.id}: path escapes public/ directory (${a.path})`);
    } else if (!existsSync(resolved) && prod) {
      err(`asset ${a.id}: file not found at public${a.path}`);
    }
  }
  if (a.mediaType === "image" && !a.decorative && !a.altText) err(`asset ${a.id}: image needs altText or decorative:true`);
}
for (const z of m.zones ?? []) {
  for (const r of [...(z.sceneAssetIds ?? [])]) if (!has("asset", r)) err(`zone ${z.id}: unknown asset ${r}`);
  for (const r of z.interactionIds ?? []) if (!has("interaction", r)) err(`zone ${z.id}: unknown interaction ${r}`);
  for (const r of z.connectsTo ?? []) if (!has("zone", r)) err(`zone ${z.id}: connectsTo unknown zone ${r}`);
  if (published(z)) for (const r of z.sceneAssetIds ?? []) { const a = ids.get(`asset:${r}`); if (a && a.status === "draft") err(`published zone ${z.id} references draft asset ${r}`); }
}
const hubs = (m.zones ?? []).filter((z) => z.kind === "hub");
if (prod && hubs.length !== 1) err(`production needs exactly one hub zone (found ${hubs.length})`);
// every published zone must be reachable from the hub
if (hubs[0]) { const seen = new Set([hubs[0].id]), q = [hubs[0].id];
  while (q.length) { const z = ids.get(`zone:${q.pop()}`); for (const n of z?.connectsTo ?? []) if (!seen.has(n)) { seen.add(n); q.push(n); } }
  for (const z of m.zones) if (published(z) && !seen.has(z.id)) err(`zone ${z.id} is not reachable from hub`); }
for (const i of m.interactions ?? []) { if (!has("zone", i.zoneId)) err(`interaction ${i.id}: unknown zone ${i.zoneId}`); if (!i.accessibleLabel) err(`interaction ${i.id}: accessibleLabel required`); }
const memOrders = new Set();
for (const mem of m.memories ?? []) {
  if (!has("asset", mem.imageAssetId)) err(`memory ${mem.id}: unknown image asset ${mem.imageAssetId}`);
  if (!has("interaction", mem.unlockedByInteractionId)) err(`memory ${mem.id}: unknown unlock interaction`);
  if (!mem.altText) err(`memory ${mem.id}: altText required`);
  if (memOrders.has(mem.sortOrder)) err(`memory ${mem.id}: duplicate sortOrder ${mem.sortOrder}`); memOrders.add(mem.sortOrder);
}
for (const [name, blk] of [["finale", m.finale], ["letter", m.letter]]) {
  if (!blk) { err(`${name} missing`); continue; }
  if (prod && !blk.approvedByOwner) err(`${name}: approvedByOwner must be true for production`);
  if (prod && (!blk.paragraphs || blk.paragraphs.length === 0)) err(`${name}: no paragraphs (never synthesize copy)`);
}
if (prod && (m.memories ?? []).length === 0) err("production needs at least one owner-approved memory");
if (prod && (m.zones ?? []).filter(published).length === 0) err("production needs at least one published zone");
const scan = (o, path = "") => { if (typeof o === "string") { if (PLACEHOLDER.test(o)) err(`placeholder token at ${path}: "${o.slice(0, 40)}"`); }
  else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) scan(v, `${path}/${k}`); };
if (prod) scan(m); else warn("non-production mode: placeholder scan and approval gates skipped");

warns.forEach((w) => console.warn("warn:", w));
if (errors.length) { console.error(`\nFAILED — ${errors.length} problem(s):`); errors.forEach((e) => console.error(" -", e)); process.exit(1); }
console.log(`OK (${prod ? "production" : "template"} mode): ${m.zones?.length ?? 0} zones, ${m.memories?.length ?? 0} memories, ${m.assets?.length ?? 0} assets`);

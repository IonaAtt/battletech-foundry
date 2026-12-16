// Usage: node tests/build-corpus.mjs <folder with .mtf files> [file to print]
// Parses every file and builds the Foundry Actor data, checking it is consistent.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { EquipmentDatabase } from "../module/importer/equipment-db.mjs";
import { parseMtf } from "../module/importer/mtf-parser.mjs";
import { buildMechActor } from "../module/importer/mech-builder.mjs";

const db = new EquipmentDatabase(JSON.parse(readFileSync(new URL("../data/equipment.json", import.meta.url))).equipment);
let n = 0;
const newId = () => (++n).toString(36).padStart(16, "0");
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith(".mtf") && files.push(p); } })(process.argv[2]);

const problems = [];
for (const f of files) {
  const { unit } = parseMtf(readFileSync(f, "utf8"), db);
  const actor = buildMechActor(unit, db, newId);
  const ids = new Set(actor.items.map((i) => i._id));
  for (const [loc, l] of Object.entries(actor.system.locations)) {
    if (l.structure.max <= 0) problems.push(`${f}: ${loc} has no structure`);
    if (l.slots.length > 12) problems.push(`${f}: ${loc} has ${l.slots.length} slots`);
    for (const s of l.slots) if (s.itemId && !ids.has(s.itemId)) problems.push(`${f}: slot points to missing item`);
  }
  for (const i of actor.items) {
    if (i.type === "weapon" && !i.system.damageLabel) problems.push(`${f}: ${i.name} has no damage`);
    if (i.type === "ammo" && !i.system.shots.max) problems.push(`${f}: ${i.name} has no shots`);
  }
}
console.log(`${files.length} 'Mechs built, ${problems.length} problems`);
console.log(problems.slice(0, 15).join("\n"));
if (process.argv[3]) {
  const a = buildMechActor(parseMtf(readFileSync(process.argv[3], "utf8"), db).unit, db, newId);
  console.log(JSON.stringify({ ...a, system: { ...a.system, description: "…", locations: { ct: a.system.locations.ct } } }, null, 1));
}

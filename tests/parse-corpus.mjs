// Usage: node tests/parse-corpus.mjs <folder with .mtf files> [file to print]
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { EquipmentDatabase } from "../module/importer/equipment-db.mjs";
import { parseMtf } from "../module/importer/mtf-parser.mjs";

const db = new EquipmentDatabase(JSON.parse(readFileSync(new URL("../data/equipment.json", import.meta.url))).equipment);
const root = process.argv[2];
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith(".mtf") && files.push(p); } })(root);

let ok = 0, warned = 0, failed = 0, armorMismatch = 0, weaponMismatch = 0;
const unknown = new Map();
for (const f of files) {
  try {
    const { unit, warnings } = parseMtf(readFileSync(f, "utf8"), db);
    if (warnings.length) {
      warned++;
      for (const w of warnings) if (w.startsWith("Unrecognised")) for (const n of w.slice(24).split(", ")) unknown.set(n, (unknown.get(n) ?? 0) + 1);
    } else ok++;
    // Every weapon in the "Weapons:" list should appear as a weapon mount.
    const weaponMounts = unit.mounts.filter((m) => m.type === "weapon").length;
    if (weaponMounts !== unit.weaponList.length) {
      weaponMismatch++;
      if (process.env.VERBOSE) console.log("weapons", f, weaponMounts, unit.weaponList.length);
    }
    for (const [loc, a] of Object.entries(unit.armor)) if (!(loc in unit.structurePoints)) armorMismatch++;
  } catch (e) { failed++; console.log("FAIL", f, e.message); }
}
console.log({ files: files.length, ok, warned, failed, weaponMismatch, armorMismatch });
console.log("Top unknown:", [...unknown].sort((a, b) => b[1] - a[1]).slice(0, 40));
if (process.argv[3]) {
  const { unit, warnings } = parseMtf(readFileSync(process.argv[3], "utf8"), db);
  console.log(JSON.stringify({ ...unit, fluff: undefined, locations: undefined }, null, 1).slice(0, 4000), warnings);
}

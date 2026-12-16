/**
 * Turns a parsed .mtf unit into Foundry Actor data with embedded Items.
 * No Foundry dependencies: the id generator is passed in so Node tests can run it.
 */

import { CONFIG_LOCATIONS } from "./mtf-parser.mjs";

const REAR_ARMOR = ["ct", "lt", "rt"];

/** Head and legs have 6 critical slots; .mtf files pad every location to 12. */
function trimSlots(loc, slots) {
  const size = ["hd", "ll", "rl", "cl", "fll", "frl", "rll", "rrl"].includes(loc) ? 6 : 12;
  const extra = slots.slice(size);
  return extra.every((s) => s.kind === "empty") ? slots.slice(0, size) : slots;
}

/** Damage of one missile for cluster weapons. */
function damagePerMissile(ammoType) {
  if (/SRM|ATM/.test(ammoType)) return 2;
  return 1;
}

function weaponSystem(eq, mount) {
  const w = eq.weapon ?? {};
  const [short = 0, medium = 0, long = 0, extreme = 0] = w.ranges ?? [];
  let damageType = "direct";
  let damage = 0;
  let damageLabel = "";
  if (typeof w.damage === "number") {
    damage = Math.round(w.damage);
    damageLabel = String(damage);
  } else if (w.damage === "cluster") {
    damageType = "cluster";
    damage = damagePerMissile(w.ammoType ?? "");
    damageLabel = w.ammoType === "MML" ? "1/msl (LRM), 2/msl (SRM)" : `${damage}/msl`;
  } else if (Array.isArray(w.damage)) {
    damageType = "variable";
    damage = Math.round(w.damage[0] ?? 0);
    damageLabel = w.damage.map((d) => Math.round(d)).join("/");
  } else if (typeof w.damage === "string") {
    damageType = ["variable", "special", "artillery"].includes(w.damage) ? w.damage : "special";
    damageLabel = w.damage;
  }
  return {
    heat: Math.round(w.heat ?? 0),
    damageType, damage, damageLabel,
    rackSize: w.rackSize ?? 0,
    ammoType: w.ammoType ?? "NA",
    toHitModifier: eq.toHitModifier ?? 0,
    range: { minimum: w.minRange ?? 0, short, medium, long, extreme }
  };
}

/**
 * @param {object} unit             Result of parseMtf().unit
 * @param {EquipmentDatabase} db
 * @param {() => string} newId      Generates a 16-character document id.
 * @returns {{name: string, type: "mech", system: object, items: object[]}}
 */
export function buildMechActor(unit, db, newId) {
  const items = [];
  const itemIdByMount = new Map();

  for (const mount of unit.mounts) {
    const eq = db.equipment[mount.equipId];
    // Heat sinks and jump jets are tracked in the slots and in the 'Mech's stats, not as Items.
    const firstSlot = Object.values(unit.slots).flat().find((s) => s.mount === mount.index);
    if (!eq || ["heatSink", "jumpJet", "filler"].includes(firstSlot?.kind)) continue;

    const id = newId();
    itemIdByMount.set(mount.index, id);
    const common = {
      equipId: mount.equipId,
      location: mount.location,
      splitLocation: mount.splitTo ?? "",
      rear: mount.rear,
      omnipod: mount.omnipod,
      slots: mount.slotCount,
      tonnage: typeof eq.tonnage === "number" ? eq.tonnage : 0,
      techBase: eq.techBase ?? "",
      flags: eq.flags ?? []
    };
    let type = "equipment";
    let system = { ...common, toHitModifier: eq.toHitModifier ?? 0 };
    if (eq.type === "weapon") {
      type = "weapon";
      system = { ...common, ...weaponSystem(eq, mount) };
    } else if (eq.type === "ammo") {
      type = "ammo";
      const a = eq.ammo ?? {};
      system = {
        ...common,
        ammoType: a.type ?? "",
        rackSize: a.rackSize ?? 0,
        damagePerShot: a.damagePerShot ?? 0,
        shots: { value: a.shots ?? 0, max: a.shots ?? 0 },
        explosive: eq.explosive ?? false
      };
    }
    items.push({
      _id: id,
      name: eq.name + (mount.rear ? " (R)" : ""),
      type,
      system,
      sort: items.length * 100
    });
  }

  const locations = {};
  for (const loc of CONFIG_LOCATIONS[unit.config]) {
    const armor = unit.armor[loc] ?? { front: 0, rear: 0 };
    const structure = unit.structurePoints[loc] ?? 0;
    const rear = REAR_ARMOR.includes(loc) ? armor.rear : 0;
    locations[loc] = {
      armor: { value: armor.front, max: armor.front },
      rear: { value: rear, max: rear },
      structure: { value: structure, max: structure },
      destroyed: false,
      slots: trimSlots(loc, unit.slots[loc] ?? []).map((s) => ({
        name: s.kind === "empty" ? "" : s.name,
        kind: s.kind,
        system: s.system,
        itemId: s.mount !== null ? (itemIdByMount.get(s.mount) ?? null) : null,
        hit: false,
        rear: s.rear,
        armored: s.armored,
        omnipod: s.omnipod
      }))
    };
  }

  const name = [unit.chassis, unit.model].filter(Boolean).join(" ")
    + (unit.clanName ? ` (${unit.clanName})` : "");
  const description = ["overview", "capabilities", "deployment", "history"]
    .filter((k) => unit.fluff[k])
    .map((k) => unit.fluff[k])
    .join("");

  return {
    name: name || "BattleMech",
    type: "mech",
    system: {
      chassis: unit.chassis,
      model: unit.model,
      clanName: unit.clanName,
      config: unit.config,
      omni: unit.omni,
      techBase: unit.techBase,
      tonnage: unit.mass,
      era: unit.era,
      rulesLevel: unit.rulesLevel,
      role: unit.role,
      source: unit.source,
      mulId: unit.mulId,
      engine: { rating: unit.engine.rating, type: unit.engine.type, label: unit.engine.typeText },
      structureType: unit.structure,
      armorType: unit.armorType,
      myomer: unit.myomer,
      gyro: unit.gyro,
      cockpit: unit.cockpit,
      heatSinks: {
        count: unit.heatSinks.count,
        type: unit.heatSinks.type,
        label: unit.heatSinks.typeText,
        baseChassis: unit.baseChassisHeatSinks
      },
      movement: { walk: unit.walk, jump: unit.jump },
      heat: { value: 0 },
      locations,
      quirks: unit.quirks,
      description
    },
    items
  };
}

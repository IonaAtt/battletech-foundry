import { BT } from "../config.mjs";

const fields = foundry.data.fields;

/** A {value, max} pair of whole numbers, used for armor and structure points. */
function points() {
  return new fields.SchemaField({
    value: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 }),
    max: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 })
  });
}

/** One critical slot of a location. */
function criticalSlot() {
  return new fields.SchemaField({
    name: new fields.StringField({ required: true, blank: true, initial: "" }),
    kind: new fields.StringField({ required: true, initial: "empty", choices: BT.slotKinds }),
    // For "system" slots: engine, gyro, shoulder, upperArm, sensors...
    system: new fields.StringField({ required: false, nullable: true, initial: null }),
    // Embedded Item (weapon, ammo or equipment) this slot belongs to.
    itemId: new fields.StringField({ required: false, nullable: true, initial: null }),
    hit: new fields.BooleanField({ initial: false }),
    rear: new fields.BooleanField({ initial: false }),
    armored: new fields.BooleanField({ initial: false }),
    omnipod: new fields.BooleanField({ initial: false })
  });
}

/** Armor, internal structure and critical slots of one location. */
function location() {
  return new fields.SchemaField({
    armor: points(),
    rear: points(),
    structure: points(),
    slots: new fields.ArrayField(criticalSlot()),
    destroyed: new fields.BooleanField({ initial: false })
  });
}

/** System data for Actors of type "mech" (a BattleMech record sheet). */
export class MechData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const text = (initial = "") => new fields.StringField({ required: true, blank: true, initial });
    const int = (initial = 0, options = {}) =>
      new fields.NumberField({ required: true, integer: true, min: 0, initial, ...options });

    return {
      chassis: text(),
      model: text(),
      clanName: text(),
      config: new fields.StringField({ required: true, initial: "biped", choices: Object.keys(BT.configs) }),
      omni: new fields.BooleanField({ initial: false }),
      techBase: text("Inner Sphere"),
      tonnage: int(20),
      era: new fields.NumberField({ required: false, nullable: true, integer: true, initial: null }),
      rulesLevel: new fields.NumberField({ required: false, nullable: true, integer: true, initial: null }),
      role: text(),
      source: text(),
      mulId: new fields.NumberField({ required: false, nullable: true, integer: true, initial: null }),

      engine: new fields.SchemaField({
        rating: int(0),
        type: text("fusion"),
        label: text()
      }),
      structureType: text("Standard"),
      armorType: text("Standard"),
      myomer: text("Standard"),
      gyro: text("Standard Gyro"),
      cockpit: text("Standard Cockpit"),

      heatSinks: new fields.SchemaField({
        count: int(10),
        type: new fields.StringField({ required: true, initial: "single", choices: Object.keys(BT.heatSinkTypes) }),
        label: text("Single"),
        baseChassis: new fields.NumberField({ required: false, nullable: true, integer: true, initial: null })
      }),

      movement: new fields.SchemaField({
        walk: int(0),
        jump: int(0)
      }),

      heat: new fields.SchemaField({
        value: int(0, { max: 50 })
      }),

      pilot: new fields.SchemaField({
        name: text(),
        gunnery: int(4, { max: 8 }),
        piloting: int(5, { max: 8 }),
        hits: int(0, { max: 6 })
      }),

      locations: new fields.TypedObjectField(location(), {
        validateKey: (key) => key in BT.locations
      }),

      quirks: new fields.ArrayField(new fields.StringField()),
      description: new fields.HTMLField({ required: true, blank: true })
    };
  }

  prepareDerivedData() {
    this.movement.run = Math.ceil(this.movement.walk * 1.5);

    const perSink = ["double", "clanDouble", "laser"].includes(this.heatSinks.type) ? 2 : 1;
    this.heatSinks.dissipation = this.heatSinks.count * perSink;

    let armor = 0, armorMax = 0, structure = 0, structureMax = 0;
    for (const loc of Object.values(this.locations)) {
      armor += loc.armor.value + loc.rear.value;
      armorMax += loc.armor.max + loc.rear.max;
      structure += loc.structure.value;
      structureMax += loc.structure.max;
    }
    this.totals = { armor, armorMax, structure, structureMax };
  }
}

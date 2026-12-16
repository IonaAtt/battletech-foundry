import { BT } from "../config.mjs";

const fields = foundry.data.fields;

/** Fields every piece of 'Mech equipment shares. */
function mountedFields() {
  return {
    equipId: new fields.StringField({ required: true, blank: true, initial: "" }),
    location: new fields.StringField({ required: true, blank: true, initial: "" }),
    // A weapon split across two locations (e.g. right torso + center torso).
    splitLocation: new fields.StringField({ required: true, blank: true, initial: "" }),
    rear: new fields.BooleanField({ initial: false }),
    omnipod: new fields.BooleanField({ initial: false }),
    slots: new fields.NumberField({ required: true, integer: true, min: 0, initial: 1 }),
    tonnage: new fields.NumberField({ required: true, min: 0, initial: 0 }),
    techBase: new fields.StringField({ required: true, blank: true, initial: "" }),
    destroyed: new fields.BooleanField({ initial: false }),
    flags: new fields.ArrayField(new fields.StringField()),
    description: new fields.HTMLField({ required: true, blank: true })
  };
}

const int = (initial = 0) => new fields.NumberField({ required: true, integer: true, min: 0, initial });

/** A weapon mounted on a 'Mech. */
export class WeaponData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...mountedFields(),
      heat: int(0),
      damageType: new fields.StringField({ required: true, initial: "direct", choices: BT.damageTypes }),
      // Damage per hit, or per missile for cluster weapons.
      damage: int(0),
      damageLabel: new fields.StringField({ required: true, blank: true, initial: "" }),
      rackSize: int(0),
      ammoType: new fields.StringField({ required: true, blank: true, initial: "NA" }),
      toHitModifier: new fields.NumberField({ required: true, integer: true, initial: 0 }),
      range: new fields.SchemaField({
        minimum: int(0),
        short: int(0),
        medium: int(0),
        long: int(0),
        extreme: int(0)
      })
    };
  }

  get usesAmmo() {
    return this.ammoType && this.ammoType !== "NA";
  }
}

/** One ton (one slot) of ammunition. */
export class AmmoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...mountedFields(),
      ammoType: new fields.StringField({ required: true, blank: true, initial: "" }),
      rackSize: int(0),
      damagePerShot: int(0),
      shots: new fields.SchemaField({ value: int(0), max: int(0) }),
      explosive: new fields.BooleanField({ initial: true })
    };
  }
}

/** Any other equipment: CASE, ECM, Artemis, MASC, physical weapons... */
export class EquipmentData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ...mountedFields(),
      toHitModifier: new fields.NumberField({ required: true, integer: true, initial: 0 })
    };
  }
}

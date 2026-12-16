import { BT, SYSTEM_ID } from "../config.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2, ItemSheetV2 } = foundry.applications.sheets;

/**
 * First, functional version of the 'Mech record sheet.
 * It shows and edits all the imported data; the visual MekBay-style sheet
 * (paper doll, clickable armor pips) is step 2 of the plan.
 */
export class MechSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["battletech", "mech-sheet"],
    position: { width: 820, height: 760 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      toggleCrit: MechSheet.#onToggleCrit,
      openItem: MechSheet.#onOpenItem,
      repairAll: MechSheet.#onRepairAll
    }
  };

  static PARTS = {
    sheet: { template: `systems/${SYSTEM_ID}/templates/actor/mech-sheet.hbs`, scrollable: [""] }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.document;
    const system = actor.system;
    const itemsById = actor.items;

    const locations = Object.entries(system.locations).map(([key, loc]) => ({
      key,
      label: game.i18n.localize(BT.locations[key]),
      hasRear: BT.rearArmorLocations.includes(key),
      armor: loc.armor,
      rear: loc.rear,
      structure: loc.structure,
      destroyed: loc.destroyed,
      slots: loc.slots.map((slot, index) => ({
        ...slot,
        index,
        label: slot.kind === "empty" ? "—" : (slot.itemId ? (itemsById.get(slot.itemId)?.name ?? slot.name) : slot.name),
        cssKind: `slot-${slot.kind}`
      }))
    }));

    const weapons = actor.items.filter((i) => i.type === "weapon").map((i) => ({
      id: i.id,
      name: i.name,
      location: game.i18n.localize(BT.locations[i.system.location] ?? i.system.location),
      ...i.system
    }));
    const ammo = actor.items.filter((i) => i.type === "ammo").map((i) => ({
      id: i.id, name: i.name, location: game.i18n.localize(BT.locations[i.system.location] ?? i.system.location), ...i.system
    }));
    const equipment = actor.items.filter((i) => i.type === "equipment").map((i) => ({
      id: i.id, name: i.name, location: game.i18n.localize(BT.locations[i.system.location] ?? i.system.location), ...i.system
    }));

    return Object.assign(context, {
      actor,
      system,
      source: actor.system._source,
      locations,
      weapons,
      ammo,
      equipment,
      configLabel: game.i18n.localize(BT.configs[system.config]),
      heatSinkLabel: game.i18n.localize(BT.heatSinkTypes[system.heatSinks.type]),
      editable: this.isEditable
    });
  }

  static async #onToggleCrit(event, target) {
    const { location, index } = target.dataset;
    const slots = foundry.utils.deepClone(this.document.system._source.locations[location].slots);
    const slot = slots[Number(index)];
    if (!slot || slot.kind === "empty" || slot.kind === "filler") return;
    slot.hit = !slot.hit;
    await this.document.update({ [`system.locations.${location}.slots`]: slots });
  }

  static #onOpenItem(event, target) {
    this.document.items.get(target.dataset.itemId)?.sheet.render(true);
  }

  static async #onRepairAll() {
    const update = { "system.heat.value": 0 };
    for (const [key, loc] of Object.entries(this.document.system._source.locations)) {
      update[`system.locations.${key}.armor.value`] = loc.armor.max;
      update[`system.locations.${key}.rear.value`] = loc.rear.max;
      update[`system.locations.${key}.structure.value`] = loc.structure.max;
      update[`system.locations.${key}.destroyed`] = false;
      update[`system.locations.${key}.slots`] = loc.slots.map((s) => ({ ...s, hit: false }));
    }
    await this.document.update(update);
    await this.document.updateEmbeddedDocuments("Item",
      this.document.items.map((i) => ({ _id: i.id, "system.destroyed": false })));
  }
}

/** Simple sheet for weapons, ammo and equipment. */
export class BTItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["battletech", "item-sheet"],
    position: { width: 480, height: "auto" },
    form: { submitOnChange: true }
  };

  static PARTS = {
    sheet: { template: `systems/${SYSTEM_ID}/templates/item/item-sheet.hbs` }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    return Object.assign(context, {
      item: this.document,
      system: this.document.system,
      fields: this.document.system.schema.fields,
      locationLabel: game.i18n.localize(BT.locations[this.document.system.location] ?? ""),
      editable: this.isEditable
    });
  }
}

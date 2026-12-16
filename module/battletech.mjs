/**
 * BattleTech (unofficial) game system for Foundry VTT v14.
 * Entry point: registers data models, sheets and the .mtf importer.
 */
import { BT, SYSTEM_ID } from "./config.mjs";
import { MechData } from "./data/mech.mjs";
import { WeaponData, AmmoData, EquipmentData } from "./data/items.mjs";
import { MechSheet, BTItemSheet } from "./sheets/mech-sheet.mjs";
import { addImportButton, importMtfFiles, openImportDialog, getEquipmentDatabase } from "./importer/import-mtf.mjs";

Hooks.once("init", () => {
  CONFIG.BT = BT;

  Object.assign(CONFIG.Actor.dataModels, { mech: MechData });
  Object.assign(CONFIG.Item.dataModels, { weapon: WeaponData, ammo: AmmoData, equipment: EquipmentData });
  CONFIG.Actor.trackableAttributes = {
    mech: { bar: [], value: ["heat.value", "movement.walk", "movement.jump"] }
  };

  const { DocumentSheetConfig } = foundry.applications.apps;
  DocumentSheetConfig.registerSheet(Actor, SYSTEM_ID, MechSheet, {
    types: ["mech"], makeDefault: true, label: "BT.Sheet.MechSheet"
  });
  DocumentSheetConfig.registerSheet(Item, SYSTEM_ID, BTItemSheet, {
    types: ["weapon", "ammo", "equipment"], makeDefault: true, label: "BT.Sheet.ItemSheet"
  });

  // Handy from the console or macros: game.battletech.importMtfFiles(files)
  game.battletech = { importMtfFiles, openImportDialog, getEquipmentDatabase };
});

Hooks.on("renderActorDirectory", addImportButton);

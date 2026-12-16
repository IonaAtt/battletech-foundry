/**
 * Foundry side of the .mtf importer: a dialog to pick files and the code that
 * creates one "mech" Actor per file.
 */
import { SYSTEM_ID } from "../config.mjs";
import { EquipmentDatabase } from "./equipment-db.mjs";
import { parseMtf } from "./mtf-parser.mjs";
import { buildMechActor } from "./mech-builder.mjs";

let equipmentDb = null;

/** The bundled equipment catalog, loaded once. */
export async function getEquipmentDatabase() {
  equipmentDb ??= await EquipmentDatabase.load(`systems/${SYSTEM_ID}/data/equipment.json`);
  return equipmentDb;
}

/** Ask for .mtf files and import them. */
export async function openImportDialog() {
  const { DialogV2 } = foundry.applications.api;
  const content = `
    <p>${game.i18n.localize("BT.Import.Hint")}</p>
    <div class="form-group">
      <input type="file" name="files" accept=".mtf" multiple>
    </div>`;
  const files = await DialogV2.prompt({
    window: { title: "BT.Import.Title", icon: "fa-solid fa-file-import" },
    content,
    ok: {
      label: "BT.Import.Button",
      callback: (event, button) => [...(button.form.elements.files.files ?? [])]
    },
    rejectClose: false
  });
  if (files?.length) await importMtfFiles(files);
}

/**
 * Create one Actor per .mtf file.
 * @param {File[]} files
 * @returns {Promise<Actor[]>}
 */
export async function importMtfFiles(files) {
  const db = await getEquipmentDatabase();
  const actors = [];
  for (const file of files) {
    try {
      const text = await file.text();
      const { unit, warnings } = parseMtf(text, db);
      const data = buildMechActor(unit, db, () => foundry.utils.randomID());
      const actor = await Actor.implementation.create(data, { keepEmbeddedIds: true });
      actors.push(actor);
      for (const w of warnings) {
        ui.notifications.warn(`${file.name}: ${w}`);
        console.warn(`${SYSTEM_ID} | ${file.name}: ${w}`);
      }
    } catch (err) {
      console.error(`${SYSTEM_ID} | Could not import ${file.name}`, err);
      ui.notifications.error(game.i18n.format("BT.Import.Error", { file: file.name, error: err.message }));
    }
  }
  if (actors.length) {
    ui.notifications.info(game.i18n.format("BT.Import.Done", { count: actors.length }));
  }
  return actors;
}

/** Add the "Import .mtf" button to the Actors sidebar. */
export function addImportButton(app, html) {
  if (!game.user.can("ACTOR_CREATE")) return;
  const root = html instanceof HTMLElement ? html : html[0];
  const actions = root?.querySelector(".header-actions");
  if (!actions || actions.querySelector(".bt-import-mtf")) return;
  const button = document.createElement("button");
  button.type = "button";
  button.classList.add("bt-import-mtf");
  button.innerHTML = `<i class="fa-solid fa-file-import"></i> ${game.i18n.localize("BT.Import.Button")}`;
  button.addEventListener("click", () => openImportDialog());
  actions.append(button);
}

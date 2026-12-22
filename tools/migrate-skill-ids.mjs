#!/usr/bin/env node
/**
 * One-time rewrite of stored skill ids from PF1 v11 codes to PF1 v12 ids.
 *
 *   node tools/migrate-skill-ids.mjs <storage/<worldId> folder> [--dry] [--map <file.json>] [--actors <file.json>]
 *
 * Run once per world folder at cutover, with the world stopped and storage/ copied first.
 * Day files already at version 2 are skipped, so a second run changes nothing.
 * --dry writes nothing and prints how many events each old id would change.
 * Ids not in the table are left as they are and listed.
 * --map adds old → new full ids that win over the table (e.g. `{ "prf.prf1": "perform.sing" }`).
 * --actors takes per-actor renames made after PF1's migration, applied to the translated id of that
 * actor's rolls: astora-mod's `game.astoraMod.exportSkillRenames()` file,
 * `{ "renames": { "<actorId>": { "perform.prf1": "perform.sing" } } }`. Both options must be given in the
 * first run, since a second run skips every day file.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TARGET_VERSION = 2;

const IDS = {
  acr: "acrobatics", apr: "appraise", art: "artistry", blf: "bluff", clm: "climb", crf: "craft",
  dip: "diplomacy", dev: "disableDevice", dis: "disguise", esc: "escapeArtist", fly: "fly",
  han: "handleAnimal", hea: "heal", int: "intimidate", kar: "knowledge.arcana",
  kdu: "knowledge.dungeoneering", ken: "knowledge.engineering", kge: "knowledge.geography",
  khi: "knowledge.history", klo: "knowledge.local", kna: "knowledge.nature", kno: "knowledge.nobility",
  kpl: "knowledge.planes", kre: "knowledge.religion", lin: "linguistics", lor: "lore", per: "perception",
  prf: "perform", pro: "profession", rid: "ride", sen: "senseMotive", slt: "sleightOfHand",
  spl: "spellcraft", ste: "stealth", sur: "survival", swm: "swim", umd: "useMagicDevice",
  // astora-mod custom skills, by the ids of its skill pack.
  ahp: "autohypnosis", csh: "controlShape", psi: "psicraft", kps: "knowledge.psionics",
  kma: "knowledge.martialArts",
};

/** New id for an old one, or null when the table does not know it. A dotted id translates its first part. */
export function translate(id, extra = {}) {
  if (typeof id !== "string" || !id) return null;
  if (Object.hasOwn(extra, id)) return extra[id];
  const [head, ...rest] = id.split(".");
  const mapped = IDS[head];
  if (!mapped) return null;
  return rest.length ? `${mapped}.${rest.join(".")}` : mapped;
}

/** Replace `file` without a window in which it is half written. */
function writeAtomic(file, data) {
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, file);
}

export function migrateFolder(dir, { dry = false, extra = {}, actors = {} } = {}) {
  const daysDir = path.join(dir, "days");
  const indexFile = path.join(dir, "index.json");
  if (!fs.existsSync(daysDir) || !fs.existsSync(indexFile)) {
    throw new Error(`${dir} is not a world storage folder (needs index.json and days/)`);
  }

  const counts = new Map();
  const unknown = new Map();
  let changedFiles = 0;
  let skippedFiles = 0;

  for (const name of fs.readdirSync(daysDir).filter((n) => n.endsWith(".json")).sort()) {
    const file = path.join(daysDir, name);
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    if ((data.version ?? 1) >= TARGET_VERSION) {
      skippedFiles++;
      continue;
    }
    for (const e of data.events ?? []) {
      if (e.c !== "skill" || e.k == null) continue;
      let next = translate(e.k, extra);
      if (next === null) {
        unknown.set(e.k, (unknown.get(e.k) ?? 0) + 1);
        continue;
      }
      const renamed = e.a ? actors[e.a]?.[next] : undefined;
      const label = renamed ? `${e.k} -> ${renamed} (actor ${e.a})` : e.k;
      if (renamed) next = renamed;
      counts.set(label, (counts.get(label) ?? 0) + 1);
      e.k = next;
    }
    data.version = TARGET_VERSION;
    if (!dry) writeAtomic(file, data);
    changedFiles++;
  }

  if (!dry) {
    const index = JSON.parse(fs.readFileSync(indexFile, "utf8"));
    if ((index.version ?? 1) < TARGET_VERSION) {
      index.version = TARGET_VERSION;
      writeAtomic(indexFile, index);
    }
  }

  return { changedFiles, skippedFiles, counts, unknown };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const dry = args.includes("--dry");
  const valueOf = (flag) => {
    const at = args.indexOf(flag);
    return { at, value: at >= 0 ? args[at + 1] : null };
  };
  const map = valueOf("--map");
  const act = valueOf("--actors");
  const taken = new Set([map.at + 1, act.at + 1].filter((i) => i > 0));
  const dir = args.find((a, i) => !a.startsWith("--") && !taken.has(i));
  if (!dir || (map.at >= 0 && !map.value) || (act.at >= 0 && !act.value)) {
    console.error("Usage: node tools/migrate-skill-ids.mjs <storage/<worldId> folder> [--dry] [--map <file.json>] [--actors <file.json>]");
    process.exit(2);
  }
  const extra = map.value ? JSON.parse(fs.readFileSync(map.value, "utf8")) : {};
  const actors = act.value ? JSON.parse(fs.readFileSync(act.value, "utf8")).renames ?? {} : {};
  const { changedFiles, skippedFiles, counts, unknown } = migrateFolder(path.resolve(dir), { dry, extra, actors });
  console.log(`${dry ? "Would change" : "Changed"} ${changedFiles} day file(s); ${skippedFiles} already at version ${TARGET_VERSION}.`);
  for (const [id, n] of [...counts].sort()) console.log(`  ${id.includes(" -> ") ? id : `${id} -> ${translate(id, extra)}`}: ${n}`);
  if (unknown.size) {
    console.log("Left unchanged (not in the table):");
    for (const [id, n] of [...unknown].sort()) console.log(`  ${id}: ${n}`);
  }
}

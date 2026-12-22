export const MODULE_ID = "pf1-roll-statistics";
export const ROLL_REQUESTS_ID = "pf1-roll-requests";

/** Day-file format version. 2: skill ids are PF1 v12 ids (tools/migrate-skill-ids.mjs). */
export const STORAGE_VERSION = 2;

/** Longest a recorded change waits in memory before it is written. §3.2 */
export const FLUSH_DELAY_MS = 60_000;

export const SETTINGS = {
  rolloverHour: "rolloverHour",
  visibility: "visibility",
};

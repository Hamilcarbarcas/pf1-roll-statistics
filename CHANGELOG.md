# Changelog

<!--
  Release process: before tagging v<x.y.z>, rename the "Unreleased" heading
  below to "## [<x.y.z>] - <YYYY-MM-DD>". The release workflow extracts the
  section whose heading matches the pushed tag and uses it as the GitHub
  release body. If no matching section exists, the release fails.
-->

## Unreleased

### Changed
- Requires Foundry VTT 14 and PF1 12.0 or later.
- Skill rolls are stored under PF1 v12's skill ids. Day files are now format 2.

### Fixed
- Save rows read "Fortitude", not "[object Object]", on PF1 v12.
- A skill of a deleted character is named from PF1's skill list instead of showing its id.

### Upgrading
- `tools/migrate-skill-ids.mjs` rewrites statistics recorded on PF1 v11 to the new skill ids, once per world. See the README.
- Its `--actors <file.json>` applies per-character skill renames (astora-mod's `exportSkillRenames()` file) to that character's rolls.

### Added
- Records every roll on the GM's client: dice, natural d20, total, roller and character, item and target defenses. Stored per day in the module's storage folder.
- Rolls made on PF1 Roll Requests cards are recorded, including repicks and amended results.
- Rolls made while no GM was connected are recovered from the chat log at the next GM login.
- Deleting a card from today's session removes its rolls; clearing chat or bulk deletes don't.
- **Day starts at (hour)** setting, default 4 am.
- **Roll Statistics window**, opened from the Journal Notes scene controls: Dice Averages (Users and Actors), Fortune, Attacks, and Checks and Saves, for a session, the last N sessions, or lifetime.
- **Attacks** and **Checks and Saves** cover PCs, Player NPCs, Other NPCs and Foes (pick any mix), with a table per character.
- **Sharing:** the GM can show any report to chosen players, and set which reports players can open themselves.
- Report data from the console: `game.pf1RollStatistics.report(id, params)`.

# PF1 Roll Statistics

Tracks dice rolls for Pathfinder 1e and reports them per session and over the long term.

**Manifest URL:** `https://github.com/Hamilcarbarcas/pf1-roll-statistics/releases/latest/download/module.json`

## Requirements
- Foundry VTT v14
- PF1e system v12.0 or later

## Contents

- [Overview](#overview)
- [What gets recorded](#what-gets-recorded)
- [Sessions](#sessions)
- [Reports](#reports)
  - [Opening the reports](#opening-the-reports)
  - [Dice Averages](#dice-averages)
  - [Fortune](#fortune)
  - [Attacks](#attacks)
  - [Checks and Saves](#checks-and-saves)
  - [Sharing and visibility](#sharing-and-visibility)
- [Settings](#settings)
- [Upgrading from PF1 v11](#upgrading-from-pf1-v11)

## Overview

Records every roll made in the game: the dice, the natural d20, the total, who rolled it and as
which character. Reports show averages, luck and success rates for a session, the last few
sessions, or the whole campaign.

## What gets recorded

- Attacks, crit confirmations, damage and healing, with the item that made them.
- Skill checks, saves, ability checks, initiative, caster level and concentration checks.
- Plain dice rolls from chat and macros.
- Rolls made on [PF1 Roll Requests](https://github.com/Hamilcarbarcas/pf1-roll-requests) cards. With
  an older version of Roll Requests, a roll is credited to the character's player (or the GM for
  creatures no player owns), since the card doesn't record who clicked.

The GM's client does the recording, so a GM needs to be logged in. Rolls made while no GM is
connected are picked up from the chat log the next time one logs in.

Deleting a roll's chat card removes it from the statistics, if it's from today's session.
Clearing the chat log or deleting many cards at once doesn't, so cleaning up chat keeps your
history.

## Sessions

Each day is a session. The day starts at 4 am by default, so a game that runs past midnight stays
one session.

## Reports

### Opening the reports

Click the chart button in the **Journal Notes** scene controls. Pick a report on the left, and a
session, the last few sessions, or lifetime at the top.

Averages show how many rolls they cover in brackets. Green means above average, red means below.
Hover over a number for the expected value.

**Attacks** and **Checks and Saves** cover several characters at once. Tick which kinds to include:

- **PCs:** characters assigned to a player.
- **Player NPCs:** other characters a player owns, such as companions and summons.
- **Other NPCs:** friendly and neutral creatures.
- **Foes:** hostile and secret creatures.

Each character gets its own heading and table.

### Dice Averages

The average roll on each die size, in two reports listed under **Dice Averages**: **Users** has
one row per player, with the GM below, and **Actors** has one row per character or creature.
Click a number to see how often each face came up.

### Fortune

Who was lucky and who wasn't:

- **d20 luck** ranks players by how high they rolled on their d20s, from −100% (all 1s) to +100%
  (all 20s).
- **All-dice luck** does the same across every die. Each die counts the same, so a 6 on a d6 is
  as lucky as a 20 on a d20.
- **Critical luck** ranks players by natural 20s minus natural 1s, shown as a count and as a
  share of their d20s.

All three count only the dice that were kept. The dropped die of a roll-twice doesn't count.

The GM is listed separately and isn't ranked against the players.

### Attacks

Attacks grouped by weapon or ability: average roll, average hit (the attack total), hit rate,
threats, confirmed crits, and average damage. A confirmed crit's extra damage is included in the
damage. Healing abilities show average healing.

Hit rates and confirmed crits count only attacks made against exactly one target, compared with
that target's AC (CMD for combat maneuvers). Hover over a rate to see how many attacks it covers.

### Checks and Saves

Saves, skills, ability checks, initiative and spellcasting checks: average roll, average total,
and the success rate where the DC was known.

### Sharing and visibility

Dice Averages (Users) and Fortune are open to everyone. The GM decides about the rest:

- **Share** shows the report you're looking at to the players you pick, in a window of its own.
- **Visible to** lets players open a report themselves: **Everyone**, **GM only**, or **Owners**
  (players see it only for characters they own).

## Settings

- **Day starts at (hour):** the hour a new day's session begins.

## Upgrading from PF1 v11

PF1 v12 renamed every skill (`per` is now `perception`, `kar` is now `knowledge.arcana`). Statistics recorded on
v11 keep the old names until they are rewritten, so one skill would show as two rows. Rewrite each world's storage
once, with the world stopped and a copy of the folder made first:

```
node tools/migrate-skill-ids.mjs Data/modules/pf1-roll-statistics/storage/<worldId> --dry
node tools/migrate-skill-ids.mjs Data/modules/pf1-roll-statistics/storage/<worldId>
```

`--dry` only counts. Each day file is rewritten once and marked; running the script again changes nothing. Skills
the script does not know are listed and left alone. To rename them too, give `--map <file.json>` with old and new
ids (`{ "prf.prf1": "perform.sing" }`) in that same first run.

Skills renamed on each character after PF1's own migration (astora-mod gives a Perform PF1 kept as `perform.prf1`
its standard id, `perform.sing`) need that character's renames: give `--actors <file.json>`, the file
`game.astoraMod.exportSkillRenames()` downloads, in the same first run. Each character's rolls then follow its own
renames.

Start the world under v13 once with a GM logged in before upgrading, so every roll still in chat is recorded first.

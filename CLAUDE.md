# CLAUDE.md — authoring a Galactic War card

This file provides guidance to Claude Code (claude.ai/code) when writing cards **for a
user** from the New-GW-Cards template. The template's repo root is the mod root, and this
file sits in it, so it applies both in the template repo and in the copy the author
renames into their `client_mods`. `CONTRIBUTING.md` governs the other job — changing the
template itself — and does not travel with the copy.

`README.md` and the pages in `docs/`, which do travel, are the author-facing guide,
written in plain English for someone who does not code. `README.md` is the landing page
and contents; `docs/` holds one page per topic. Together they are the reference for what
every part of a card does, and you should follow them. This file adds what the guide
deliberately leaves out: where to find the real values on the user's own machine, and
the runtime behaviour that often fails **silently** when you get it wrong, or with a
message the user is not watching for.

The user may know nothing about coding. Explain what you changed in plain language, keep
the heavy comment style the template uses, and never leave a placeholder behind.

## Find these three things first

Ask the user for anything you cannot locate.

- **`<PA>` — the game install.** Ends in
  `steamapps/common/Planetary Annihilation Titans/media`. **Read-only. Never edit it.**
- **`<data>` — the PA user data directory.** `%LOCALAPPDATA%\Uber Entertainment\Planetary
Annihilation` on Windows. The author's mod is a copy of this folder under
  `<data>/client_mods/<their identifier>/`. **It may not exist yet** — creating
  `client_mods/`, copying the folder, renaming it, and syncing the identifier is part of
  the job (see "Setting the mod up" below).
- **`<GWO>` — Galactic War Overhaul.** A hard dependency: cards do nothing without it.
  Normally it is a zip the game reads directly, at
  `<data>/download/com.pa.quitch.gwaioverhaul.zip` — read files straight out of it
  (`unzip -p`, or Python's `zipfile`), do not unpack it into the user's mod folders. If
  the zip is missing, have the user install GWO rather than guessing at its contents.

Prefer these local copies to anything on GitHub: they are what the user is actually
running. The three exceptions are GWO's `docs/`, `scripts/`, and `test/`, which the zip
does not contain — read those from a `GW-AI-Overhaul` checkout if the user has one, otherwise from
the repo's **`master`** branch (what releases are built from). Never read `develop`; it
can be ahead of what is live. A checkout may be on `develop`, so check its branch first,
and read with `git show master:<path>` when it is not on `master`.

## Never invent an identifier — read it from a file

Every one of these fails quietly when wrong: a bad icon name renders blank, a bad
`toBuild` changes nothing, a bad unit path warns once in a console the user is not
watching. Look each one up.

| What you need                                           | Where it is                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit paths, and the stat names you put in `path`        | `<PA>/pa_ex1/units/**` first, then `<PA>/pa/units/**`; follow the `base_spec` chain for inherited stats. A unit's own ammo and tools sit in its unit folder; shared ones and the `base_*` specs live under `<PA>/pa_ex1/ammo/` and `<PA>/pa_ex1/tools/` first, then `<PA>/pa/ammo/`, `<PA>/pa/tools/`                                     |
| GWO unit IDs (`gwoUnit.*`) and group IDs (`gwoGroup.*`) | `<GWO>` → `ui/mods/com.pa.quitch.gwaioverhaul/shared/units.js` and `shared/unit_groups.js`                                                                                                                                                                                                                                                |
| Race and add-on unit IDs (`gwoUnit.legion.shank`)       | `<GWO>` → `ui/mods/com.pa.quitch.gwaioverhaul/race/*.js` and `addon/*.js`, the `units` block. Keys are generated and change with race-mod updates. A key whose path is already a stock `gwoUnit` path is left out of `gwoUnit`: use the stock key                                                                                         |
| Race and add-on unit stats                              | the race's server mod zip in `<data>/download/` (for example `com.pa.legion-expansion-server.zip`); `base_spec` may lead back into `<PA>`                                                                                                                                                                                                 |
| `gwoCard` helpers and exactly what they return          | `<GWO>` → `ui/mods/com.pa.quitch.gwaioverhaul/shared/cards.js`                                                                                                                                                                                                                                                                            |
| Worked examples of finished cards                       | `<GWO>` → `ui/main/game/galactic_war/cards/*.js` (hundreds of them); stock ones at `<PA>/ui/main/game/galactic_war/cards/*.js`                                                                                                                                                                                                            |
| Tech icon file names for `icon`                         | `<PA>/ui/main/game/galactic_war/gw_play/img/tech/` — that directory listing is the complete set of stock names                                                                                                                                                                                                                            |
| Discovery voice lines for `audio`                       | the list in the comment in `ui/main/game/galactic_war/cards/tech_card_id.js`                                                                                                                                                                                                                                                              |
| AI `toBuild` names                                      | `to_build` values in `<PA>/pa/ai/{fabber,factory,platoon}_builds/*.json`, `<PA>/pa_ex1/ai/**`, `<PA>/pa_ex1/ai_queller/q_*/**`, and `<GWO>` → `pa/ai_penchant/**`                                                                                                                                                                         |
| AI `builders` roles                                     | keys under `unit_map` in `<PA>/pa_ex1/ai/unit_maps/ai_unit_map.json` and `ai_unit_map_x1.json` (TITANS roles such as `SupportCommander` are only in `_x1`), `<PA>/pa_ex1/ai_queller/q_*/unit_maps/*.json`, and `<GWO>` → `pa/ai_penchant/unit_maps/*.json`. `pa_ex1` shadows `<PA>/pa/ai/unit_maps/ai_unit_map.json`: never read that one |
| Platoon template names (`squad`'s `toBuild`)            | keys under `platoon_templates` in `<PA>/pa_ex1/ai/platoon_templates/*.json`, `<PA>/pa_ex1/ai_queller/q_*/platoon_templates/*.json`, and `<GWO>` → `pa/ai_penchant/platoon_templates/**/*.json`                                                                                                                                            |
| Legal `test_type` values for AI build conditions        | the list collected by hand in GWO's `scripts/validate/schemas.js` (checkout or `master` only), otherwise the `test_type` values used in the stock build files above                                                                                                                                                                       |
| What an op or helper _actually_ does                    | `<GWO>` → `ui/mods/com.pa.quitch.gwaioverhaul/gw_play/specs.js` (unit-spec mods) and `gw_play/referee_ai.js` (AI mods). These are in the zip, so they are always available                                                                                                                                                                |
| Locale names for a `translations/<lang>.json`           | the directory listing of `<PA>/ui/main/_i18n/locales/`                                                                                                                                                                                                                                                                                    |
| The game's existing wording for a stock term            | `<PA>/ui/main/_i18n/locales/<lang>/*.json`                                                                                                                                                                                                                                                                                                |
| Worked examples of translation files                    | `<GWO>` → `ui/mods/com.pa.quitch.gwaioverhaul/translations/<lang>.json`                                                                                                                                                                                                                                                                   |
| How Mod Translations behaves                            | `<data>/download/com.pa.quitch.modtranslations.zip`, otherwise the README and `docs/design.md` on the **`main`** branch of `Quitch/Mod-Translations`                                                                                                                                                                                      |

Two path rules that catch everyone:

- Titans units are stored under `pa_ex1/` but the game mounts them into `/pa/`. **Always
  write `/pa/…`, never `/pa_ex1/…`.** Use `pa_ex1/` only to find the file on disk.
- Prefer a `gwoUnit`/`gwoGroup` ID to a raw path wherever one exists. GWO keeps them
  current, and they cannot fall foul of the rule above.

## Setting the mod up

If the user has no mod folder yet, create one before writing any card:

1. Copy this whole folder into `<data>/client_mods/` and rename it (the folder name is
   free-form; convention is to match the identifier). Copy it entire — the lint tooling
   (`package.json`, `eslint.config.mjs`, `.prettierrc`) and the guides are meant to travel
   with it, and the checker only works from inside the mod folder. PA reads `modinfo.json`
   and the files its `scenes` block names, and ignores the rest.
2. In `modinfo.json`, fill in `identifier` (style `com.pa.yourname.modname`),
   `display_name`, `description`, and `author`.
3. Change every `coui://` address under `scenes` so it contains that identifier.
   `modinfo.json` lists some loaders under more than one scene; keep all of them.
4. Rename `ui/mods/com.pa.YOURNAME.MODNAME/` to exactly that identifier.
5. If the mod ships loadouts, set a unique `LS_KEY` in `bank.js`, update the
   `coui://ui/mods/<identifier>/bank.js` line at the top of each loadout card, and
   uncomment the `model.gwoLoadoutBanks` block in `start_cards.js` and set its
   `prefix`/`path`. GWO reads that entry to find the mod's bank. Without it, or with a
   `prefix` that does not match, a locked loadout still unlocks, but GWO writes the unlock
   to its own bank (`gwaio_bank`), where it outlives the mod
   (`gw_play/treasure_loadouts.js`; `shared/loadouts.js` reads both banks). So an unlock
   seen in a test does not prove the entry is right: check that the ID lands under the
   mod's `LS_KEY`.
6. Leave `galacticWarMod` at `false` unless the user asks for it. `true` makes the mod
   mandatory in a co-op war. A viewer plays the host's war with the host's cards, so the
   host's flagged mods are published as the war's required client mods. A viewer's own
   flags count only at connect: a viewer missing one of the host's flagged mods, holding a
   flagged mod the host lacks, or running a different `version` of one, is refused. It has
   no effect in a solo war. With `false`, a viewer's own card mods reach the battle only
   through the host: the host deals the viewer's tech cards from the host's deck, so a
   card mod's tech cards reach a viewer only when the host has the mod too. Under
   per-player tech, GWO from v7.12.0 locks a viewer's loadout from a mod the host
   lacks, or one the host's mod registers only outside `gw_play`
   (Quitch/GW-AI-Overhaul#731). In v7.11.4 a loadout from a mod the host lacks was
   offered and then gave the viewer nothing in battle (Quitch/GW-AI-Overhaul#699). `docs/releasing.md`, "Sharing your mod in a co-op war",
   is the author-facing explanation.

The `scenes` addresses and the `ui/mods/` folder name must agree, or the game loads
none of the mod's scripts; the only signs are console errors naming each address, such
as stock `loadScript`'s `Failed loading <url> with 404`, in a console the user is not
watching. Keep the `identifier` in `modinfo.json` the same as them too:
the game would accept a different one (GWO's own dev checkout is `…-dev` beside an
unsuffixed folder), but one name in three places is the rule the guide teaches. A mod that
ships translations has a fourth: the string passed to `ModTranslations.register` (see
"Shipping translations").

Work in the user's copy. The template repo's own tree is the pristine skeleton — do not
fill its placeholders in.

## Registering a card

GWO never deals a card that is not registered. The card's ID is its file name without
`.js`. The `model.gwo*` arrays are documented on the guide page that uses each one:
`docs/tech-cards.md`, `docs/loadouts.md`, `docs/changing-units.md` (`gwoSpecs`),
`docs/deal.md` (`gwoCardsGrantingAdvancedTech`), `docs/advanced.md`
(`gwoReplicateCards`), and `docs/decks.md`.

Write the card in the shape its family calls for. GWO's `docs/tech-cards.md` prescribes
the first two, and both factories live in its `shared/cards.js`:

| Family                                   | Shape                        |
| ---------------------------------------- | ---------------------------- |
| Improves one unit the player already has | `gwoCard.upgradeCard({…})`   |
| Loadouts (`*_start_*`)                   | `gwoCard.loadout(CARD, {…})` |
| Everything else                          | An object literal            |

`upgradeCard` **is** the card: it supplies `visible`, the extra card slot, `getContext`, a
`withSlot` description, and an `upgradeDeal` chance gated on `requires` (checked against
`gwoCard.fieldedUnits`, so a race unit works), leaving `name`, `description`, `icon`,
`audio`, `requires`, and `buff`. The optional fields are:

- `unless`.
- `chance`, as a number or as a function of the inventory.
- `slot: false`, which skips the slot but not the `withSlot` sentence. Pass your own
  `describe` with it, as GWO's `gwaio_upgrade_subcommander_tactics.js` does.
- `describe`, `available`, and `deal`, which replace those parts.

Its `dull` is empty, so it cannot forbid units. A card that must forbid units is an
object literal. `loadout(CARD, {bank, start, apply, dulls})` returns the `{buff, dull}`
pair a start card needs and is the only shape to write one in: the
buffCount/lookupCard/maxCards/addStartCard sequence it replaces is easy to get subtly
wrong and fails quietly. The template's three example cards are one of each shape.

- Tech card → push the ID to `model.gwoCards` in `tech_cards.js`, **and** describe its
  affected units in `model.gwoCardsToUnits`. A card that changes no units goes in
  `model.gwoCardsWithoutTooltip` instead, or GWO warns about missing tooltip data.
- Card for the Replicate stars (GWO after v7.13.0; earlier versions ignore the list) →
  push the ID to `model.gwoReplicateCards` in `tech_cards.js`, and give it a
  `model.gwoCardsToUnits` or `model.gwoCardsWithoutTooltip` entry as any tech card. It is
  offered only at a Replicate star unless it is also in `model.gwoCards`. Its own `deal`
  sets its chance in the pool, as in the deck. `replicatePool.CHANCE`, from
  `coui://ui/mods/com.pa.quitch.gwaioverhaul/shared/replicate_pool.js`, is the chance of
  each of GWO's pool cards; that file is absent in v7.13.0 and earlier, so a card that
  requires it does not load there. See `docs/advanced.md`.
- Loadout → push `{ id: "…" }` to `model.gwoStartingCards` (available immediately) or
  `model.gwoNewStartCards` (must be earned) in `start_cards.js`, never both. A loadout
  ID **must contain `_start_`** (GWO's `isStartLoadoutCardId` test) and **must not begin
  `gwc_start`** (GWO reserves that prefix for base-game loadouts, and routes the card to
  the base game's bank). Use a mod-specific prefix matching the one you register in
  `model.gwoLoadoutBanks`, never `gwaio_`, `nem_`, or `tgw_`: GWO ships loadouts under
  all three, and `bankFor` (`shared/loadout_banks.js`) sends an unlock to the first bank
  whose `prefix` starts the ID, so a bank registered as `nem_start_` or `tgw_start_`
  captures GWO's own unlocks. A tech card's ID must not contain `_start_` at all: GWO
  banks a won card with such an ID as a loadout unlock (`bankWonLoadout`,
  `gw_play/cards_win.js`) and never grants it as tech. A `races` list on the entry (`{ id: "…", races: ["mla"] }`)
  names the races that can use the loadout, in place of the `_upgrade_` rule; `races` on
  a `gwoCardsToUnits` entry does not reach a loadout.
- A file that a card gives to a unit that does not already reference it must be listed in
  `model.gwoSpecs` in `specs.js`: a file one unit borrows from another, or one that no
  unit references at all, such as the Ares stomp (`gwoUnit.aresStomp`). GW copies every
  file that a player's units reference, and nothing else, so without the entry the card's
  `tag` points at nothing and GWO drops mods to the file — see "Writing a file name into a
  spec" below. A file that no unit references and no card gives to a unit has no effect
  in battle, listed or not.

**Every registered loadout ID needs a card file of that name.** `gw_start` resolves each
ID in `gwoStartingCards`/`gwoNewStartCards` through requirejs. A missing file reaches
GWO's errback, which logs `Start card failed to load: <id>`. Setup then continues
(`gw_start/setup.js`). If the player picks that loadout, war creation fails with
`No matching start card ID found`, and GWO shows its generation-error message
(`gw_start/war_generation.js`); it does not retry with a new seed, as it does for a
spawn shortage. The shipped `start_cards.js` registers no loadouts and no
bank: its example IDs are in comments above two empty `push()` calls, and its
`model.gwoLoadoutBanks` block is commented out. The shipped `tech_cards.js` likewise
registers no cards. When you add an ID to either file, write its card file in the same
change. A missing file for an ID in `model.gwoCards` logs `GWO card failed to load: <id>`
and the war plays without that card.

## Co-op AI players run `buff` on a copy

A host can seat AI players in a co-op war, and under per-player tech each one picks its
own cards. It judges a card by applying it to a scratch copy of its inventory - the real
`GWInventory.applyCards` with GWO's bank and the stock bank held shut (and a mod's own
bank too, through `gwoCard.loadout`), one apply at a time, each against a
10-second timeout - and scoring what
changed: units unlocked, unit stats modded, AI mods, and Sub Commanders and card slots
added. It reads the card's ID only to treat an ID containing `_start_` as a loadout
(`isLoadout` in `gw_play/cards_coop_ai_tech.js`). GWO's doc says "never by its id" up to
v7.11.4, and gives the `_start_` rule from v7.12.0 (Quitch/GW-AI-Overhaul#704). GWO's `docs/tech-cards.md`, "How AI players judge a card", is the
authority. What that means for a card, all of it silent when wrong:

- **`buff` runs speculatively**, for cards nobody takes. It must be deterministic for a
  given inventory (random choices belong in `deal`'s `params`), touch only the
  `inventory` it is passed, and never throw. A side effect anywhere else happens for real.
  `applyCards` catches a throw, so a throwing card just looks like it does nothing.
- **It must be fast.** A hand's decision gets 20 seconds; past that, or on an error, the
  AI takes the hand's first card that is not a loadout, unjudged, and declines the hand
  if that card does not fit (`fallback` in `gw_play/coop_ai_driver.js`). After two
  timed-out decisions it declines every deal for the rest of the session.
- **List a card in `model.gwoCardsToUnits` only when it changes units.** A card with no
  effect the AI can see is valued by its own `deal` chance - unless it is in
  `gwoCardsToUnits`, which tells the AI to expect a unit effect, so it scores only its
  slot cost, which is negative, and is never taken. Feature cards go in
  `model.gwoCardsWithoutTooltip`. The chance counts only when the card's net slot change
  is -1 (`shared/coop_ai_cards.js`): a feature card built with `gwoCard.upgradeCard`
  takes a slot and adds one, nets 0, scores 0, and is never taken. `slot: false` (with
  its own `describe`, and no extra slot for players) lets the chance count; it does not
  guarantee a take, since the slot cost still applies.
- **`gwoCard.anyPlayerHasCard` and `gwoCard.getAllConnectedPlayerCards` count the AI
  players' cards** under per-player tech, as they count connected viewers'.

## `inventory.addMods` — changing unit stats

`docs/changing-units.md` documents the shape. This is the behaviour that is not obvious
from it. The
code is in `<GWO>` `ui/mods/com.pa.quitch.gwaioverhaul/gw_play/specs.js`: each op is a
function in its `ops` table.

- **`multiply` does not create.** If the stat is missing it leaves it alone and logs
  nothing; if the stat is not a number it warns and leaves it alone. `multiplyOrCreate`
  sets it to `value` when it is absent. `add` also creates when absent, and concatenates
  when the value is a string.
- **Five ops do not run in the order you write them.** Across every card in the hand, GWO
  runs all `clone` first, then `replace`, then `multiplyOrCreate`, then `multiply`, then
  `add`; everything else follows afterwards, in written order: the hand's cards in turn,
  each card's descriptors in turn (`orderOfOperations`). So another card's `replace`
  still lands before your `multiply`, and a `clone` copies its source before any card's
  `replace`, `multiply`, or `add` reaches it. A `tag` written before the `push` or
  `prepend` it tags runs before the new entry exists: it warns when nothing is at that
  index yet, or silently re-tags the entry already there, and either way the new entry
  stays untagged. So write it after. Never write two of the five ordered ops so that they
  depend on running in sequence.
- **`prepend` on text puts the text in front** (GWO after v7.13.0; v7.13.0 and earlier
  make a list of the two). On `buildable_types` the prepended text becomes the first
  clause. Before build 124761, if that clause ends, outside brackets, on a unit type no
  unit of the army carries, the engine stops reading there and the unit can build
  nothing, silently. A clause `add`ed at the end is never read when the first clause
  already stops it: the Colonel's stock expression ends on `Custom58`, which no Legion
  unit carries. There, `prepend` a clause that ends on a type every army the card reaches
  carries.
- **From build 124761, a mistake in a unit-type expression stops the server** when the
  battle loads, and the player is back at the main menu. `buildable_types` and a weapon's
  `target_priorities` hold such expressions. The mistakes are an unknown type name, two
  types with nothing between them, a missing bracket, and `&`, `|`, or `-` with nothing on
  one side. The server log names the file and the mistake. An `add` that starts with `|`
  is such a mistake on a unit that has no `buildable_types` of its own.
- **`wipe` is a string substitution, not a delete.** `value` is `[from, to]`; a bare value
  means "delete every occurrence of it". It stringifies a value that is not a string
  first, so `wipe` on a number leaves a string.
- **`pull` never removes an object or array entry, and `merge` is shallow.** `pull` is
  `_.pull`, which compares by SameValueZero, and the spec is a deep copy, so only a
  primitive entry (number, string, boolean, `null`) can match. `merge` is `_.assign`: a nested object in `value` replaces the
  existing one whole.
- **Path walking** (`applyMod`): a dot separates the segments, so a segment cannot itself
  contain one. A number indexes into an array, and `+` appends a new object to one. GWO
  creates missing intermediate levels for you, except for `multiply`, `tag`, and `clone`,
  which stop at a missing level and write nothing (`clone` warns
  `clone: attribute is missing or null`, `tag` also warns, and only `multiply` is
  silent). If an intermediate segment is a
  **string**, GWO treats it as another spec file and follows it — which means your change
  lands in that shared file and affects **every unit that references it**. GWO never
  follows the final segment (that is what `op: "tag"` exists for).
- **Observer items by layer and channel.** A segment `[layer=<layer>,channel=<channel>]`
  selects every array item whose `layer` and
  `channel` equal those values, and the change applies to each.
  `gwoCard.observerPath(layer, channel, field)` builds
  `recon.observer.items.[layer=…,channel=…].<field>`. Units order their observer items
  differently, and GWO re-aims a stock unit's mod at race and add-on stand-ins with the
  path unchanged, so an index into `recon.observer.items` hits the wrong slot on those
  units. Use the selector for one item; `gwoCard.observerPaths(count, field)` remains
  for scaling every slot alike. A selector never creates an item: no match, a missing
  level, or a level that is not an array writes nothing and logs nothing, for every op.
  A selector without both keys, in that order, logs `Invalid selector in mod` and the
  descriptor is skipped. GWO resolves it when the descriptor applies, so it sees what
  earlier op buckets did: a selector `multiply` sees another card's whole-array `replace`.
- **`file` is one path string.** Never an array. To change several units, build one
  descriptor per file — `gwoCard.mods(file, op, {path: value, …})` writes the entries for
  one file and `gwoCard.flatMapMods(files, op, …)` does the same over a list or a group.
  Both take a list of paths plus a single `value` in place of the map, which is what
  `gwoCard.paths.{navigation,damage,energyWeapon}` are for.
- **Make a unit faster or slower with `gwoCard.navigationScale(k)`**, passed as the map.
  It changes speed and turning by `k`, and braking, acceleration, and turning
  acceleration (`turn_accel`, only where the unit has one) by `k * k`, so the unit keeps
  its braking distance (`move_speed² / (2 × brake)`). `gwoCard.paths.navigation` with
  one value makes that distance `k` times longer. Past 150 the server logs a
  `distanceToStartBraking` warning, and stacked cards get there. `navigationScale`
  needs a GWO release after v7.13.0: on v7.13.0 or earlier it is undefined, the card's
  `buff` throws, and the log shows `GWO card <id> threw in buff`.
- **The file must be in play.** It has to be a unit the player was granted, or reachable
  from one, or listed in `model.gwoSpecs`. Otherwise GWO logs
  `Warning: File not found in mod` followed by the descriptor as JSON (`<GWO>`
  `gw_play/specs.js`) and skips that entry. **Expect to see this warning in normal play** — GWO deals a card touching
  several units to players owning only some of them, and dropping the rest is the
  intended behaviour. It only indicates a bug when the file _should_ have been reachable:
  a typo'd path, or a borrowed file missing from `model.gwoSpecs`.
- **`path` is required** except for `clone`. There is no whole-file replace.
- **Follow a value that is a file name with `op: "tag"`** on the same `file`, at the
  path where the file name now sits. See the section below — this is the failure that is
  hardest to spot.
- **`clone` is advanced — avoid it**, as `docs/changing-units.md` says. GWO up to
  v7.11.4 also has `eval`; v7.12.0 removes it (Quitch/GW-AI-Overhaul#723).
- **`dull` removes units only, after every card's `buff`, and every copy.** So it lists
  only the units the card forbids. Listing a unit the card itself grants means the player
  never gets it, silently. A loadout's `dulls` forbid their units for the whole war.
  `dull` cannot undo a stat change or an AI change.

### Writing a file name into a spec — `op: "tag"`

GW gives each army private copies of its specs, keyed `<path>.json<tag>`
(`.player`, `.ai0`, …), and applies that army's mods to those copies. GW generates the
copies **before** mods run (`<GWO>` `gw_play/referee_game_files.js`, then
`gw_play/spec_cache.js:tagSpec`), so a path a mod writes arrives untagged. Untagged paths
still resolve — to the stock file — so the weapon fires and the unit spawns, and the
player's entire hand misses it. The game logs nothing. This has shipped broken in GWO
itself more than once.

Every mod whose `value` is a spec reference needs a second mod, `op: "tag"`, on the same
`file`, with no `value`, written after it. Its `path` is where the reference now sits:
the same `path` after a `replace`, and the new entry's own field after a `push` or
`prepend` (`tools.1.spec_id`, never `tools`, which warns and changes nothing). The
reference fields are the ones `tagSpec` renames: `tools[].spec_id`, `ammo_id` (or
`ammo_id[].id` when it is a list), `replaceable_units`, `buildable_projectiles`,
`factory.initial_build_spec` (only when it is a string), `death_weapon.ground_ammo_spec`,
`death_weapon.air_ammo_spec`, `spawn_unit_on_death`. The `tag` op takes only a string,
so a list field (`replaceable_units`, `buildable_projectiles`) is tagged one entry at a
time by index (`buildable_projectiles.0`); `tag` on the list itself warns and changes
nothing. `tagSpec` also renames `base_spec`, but a card cannot change one: GWO's `load()`
in `gw_play/specs.js` flattens any spec that holds `base_spec` each time it reads it, so
a written `base_spec` is merged under values the spec already has, and its `tag` finds
no `base_spec` left and warns.

Two things follow.

- **Index after the fact.** `replace` runs before `push`/`prepend`/`tag`, so you tag a
  tool pushed onto a two-tool unit at `tools.2.spec_id`. Read the count from the unit's
  own spec under `<PA>`, not from the card. That count holds only while no other card in
  the hand changes how many tools the same unit has. Every card's `push`/`prepend` share
  one written-order list, so another card's tool shifts your index or yours shifts its
  index, depending on hand order; and another card's `replace` of `tools` lands before
  any `push`, so it changes the count you start from. GWO's own cards add a tool to the
  Advanced Fabrication Bot, Avenger, Bluehawk, Catapult, Firefly (a `replace` of
  `tools`), Horsefly, Inferno, Solar Array, Stingray, Storm, Stryker (a `prepend`), and
  Vanguard, and to the Colonel in a war started on the retired CEO loadout; steer the
  user away from those units.
- **The target must exist tagged**, or the tag points at nothing and the game loses the
  tool outright — a worse outcome than leaving it untagged. GW already tags a file the
  unit references; it does not tag one borrowed from another unit, which therefore needs
  listing in `model.gwoSpecs`. Tagging cascades from there: a tagged weapon brings its
  `ammo_id`, and any `spawn_unit_on_death` on that ammo, with it.

Worked examples in `<GWO>`: `cards/gwaio_upgrade_firefly.js` (replace then tag),
`gwaio_upgrade_wyrm.js` (borrowed weapon), `gwaio_upgrade_sheller.js`
(`spawn_unit_on_death`). GWO's own `docs/specs.md` carries the same rule.

## `inventory.addAIMods` — changing what the AI builds

The code is in `<GWO>` `ui/mods/com.pa.quitch.gwaioverhaul/gw_play/referee_ai.js`: every op
but `load` is a function in its `aiModOps` table, and `applyAiMods` applies them.

**Fields each op needs.** All need `type`. A missing field does not always do nothing:
see "What a missing or wrong field does" below.

| op                             | also needs                       |
| ------------------------------ | -------------------------------- |
| `load`                         | `value`                          |
| `append`, `prepend`, `replace` | `toBuild`, `idToMod`, `value`    |
| `unset`                        | `toBuild`, `idToMod`             |
| `remove`, `new`                | `toBuild`, `value`               |
| `silence`                      | `value` (`{ builders, except }`) |
| `widen`                        | `value` (`{ type, also }`)       |
| `squad`                        | `toBuild`, `value`               |

`new` reads `idToMod` as a flag. When it is truthy, `value` is one test object, pushed
into every existing group of the entry. When it is absent, `value` is a whole group (a
list of tests), added as a new group. GWO's cards use both: `gwaio_upgrade_icarus.js` the
group form, `nem_start_planetary.js` the flag form (`idToMod: true`). A single test with
no `idToMod` adds a malformed group.

`squad` works only with `type: "template"`; the other eight (`append`, `prepend`,
`replace`, `unset`, `remove`, `new`, `silence`, `widen`) work only with `fabber`,
`factory`, and `platoon`. `unset` deletes `idToMod` from the matched entry and honours `refId`/
`refValue`/`matchAll` like `replace`.

Getting that pairing wrong quietly does nothing, in both directions: a build op finds no
`build_list` in a template file, and `squad` finds no `platoon_templates` in a build list.
`applyAiMods` also wraps every op in `try`/`catch`, so an op that throws logs an error and
is skipped; it does not take the AI setup down.

**What the files look like.** `fabber`/`factory`/`platoon` files are
`{ "build_list": [ … ] }`, where each entry has `to_build`, `priority`, `builders`,
`instance_count`, and `build_conditions`. `build_conditions` is a **list of lists** — the
inner lists are groups of tests that must all pass, and the entry builds if any one group
passes. You need that shape to use `new` or `remove`. `template` files are
`{ "platoon_templates": { "<Name>": { "units": [ … ] } } }`.

**How matching works.** `toBuild` must equal an entry's `to_build` exactly — no wildcards,
no partial matches. `idToMod` is the field on that entry you are changing (`builders`,
`priority`, …). `refId`/`refValue` restrict the change to entries whose `refId` field
`_.isEqual`s `refValue` (`referee_ai.js`, `forEachMatchingTarget`): the whole current
value, list order included, as the earlier descriptors in the hand left it. A card that
appends to `builders` first stops a later card's `refValue: ["X"]` from matching. Only
`append`, `prepend`, `replace`, and `unset` read `refId`/`refValue`. `remove` and `new`
ignore them and change every entry with that `to_build`, in every AI tree; `squad`
(which matches a template key) and `silence`, `widen`, and `load` (which read no
`toBuild`) ignore them too. And `refId: "priority"` cannot pick out the TITANS tree from the others:
every TITANS combination of build kind, `to_build`, and `priority` also appears in GWO's
Penchant files.

**What a missing or wrong field does.** Nothing, silently: a `toBuild` no file contains;
`append`/`prepend`/`replace`/`unset` with no `idToMod`; `replace` against a field the
entry does not already have (it cannot create one; under `matchAll`, or with a `refId`
that a test matches, it falls through to the build conditions and changes each matched
test that has the field: after GWO v7.13.0 whatever its value, in v7.13.0 and earlier only
a truthy one); after GWO v7.13.0, `append`/`prepend` on a field they cannot add to (they
add to a list, to a string only with a string, and to a number only with a finite number);
`remove` whose `value` is not an exact copy of a whole test
object; `squad` naming a template that does not exist; `silence` on `platoon` (no
`platoon_builds` entry has `builders`). Damage, silently: a missing `toBuild` matches
every entry with no `to_build` (fabber task entries); a missing `value` on `replace`,
`new`, or `squad` writes `undefined` into the matched entries (so does one on `append` or
`prepend` in GWO v7.13.0 and earlier, as `NaN`, a string that starts with `undefined`
for `prepend` and ends with it for `append`, or an `undefined` element in a list; later
versions write nothing); `silence` with no `except` zeroes every entry in scope. A `new` with `idToMod`
and no `value` pushes `undefined` into every test group, and a later `append`, `prepend`,
`replace`, or `unset` that falls through to those tests (by `matchAll` or `refId`) then
throws on it: `applyAiMods: op threw` names that later descriptor, not the `new`. A
message: `silence` with no `value` logs `applyAiMods: op threw`; `load` with no or an
unknown `type` logs `Invalid AI file type in load mod`; an unknown `op` logs
`Invalid AI mod operation`.

**`op: "silence"`**. `value` is `{ builders: [...], except: [...] }`, both string
arrays; `except` may be empty. It sets `priority` to 0 on every entry whose
`builders` are **all** in `value.builders`, unless its `to_build` is in `value.except`. An
entry with any builder outside the list, or with no `builders`, is untouched. `except`
matches `to_build` only, so on `fabber` it cannot keep the entries that have no `to_build`
(the planet moves, teleports, and assists): they are zeroed whenever all their builders
are listed. `Teleport Commander To Planet`, `Move Commander To Planet`, and Queller's
`Commander Assist` have only `Commander`; `Move Orbital Fabber To Planet` has only
`OrbitalFabber`; `Teleport Fabber To Planet`, `Move Fabber To Planet`, and
`Fabber Assist` are zeroed once every fabber role they list (and `SupportCommander`,
where listed) is in `value.builders`. It ignores
`toBuild`, `idToMod`, `refId`, `refValue`, and `matchAll`, and it reads `treeOnly`. Use it
when a card changes what a builder can build and the AI must stop ordering everything else
from that builder. A missing `value` throws, so `applyAiMods` logs
`applyAiMods: op threw` and skips it.

**`op: "widen"`** (GWO after v7.13.0; v7.13.0 logs `Invalid AI mod operation` and
skips it). `value` is `{ type: "Structure", also: "Custom49" }`, two unit type names
(`/^\w+$/`); anything else does nothing, silently. In every file of its `type` it
rewrites each whole-word `type` in every test's `unit_type_string0` and
`unit_type_string1`, and in every placement rule's `unit_count_rules`
`unit_type_string`, as `(Structure | Custom49)`, keeping a group it has already
written, so a repeat counts the same units. Bare names only: a name that starts with
`UNITTYPE_`, in `type` or `also`, makes it do nothing. The `unit_types` push that gives
units the second type does take the prefix (`UNITTYPE_Custom49`). It runs after every
other op (`orderOfOperations`), so a `refValue` matches the expression as the earlier
descriptors left it, before the widen rewrites it. It ignores `toBuild`, `idToMod`, `refId`, `refValue`,
and `matchAll`, and it reads `treeOnly`. Use it when a card pulls a type from units that
the AI's counts name: push a spare `UNITTYPE_Custom<n>` onto those units and widen the
type by it. Worked example: `<GWO>` `cards/gwaio_start_nomad.js` (`Custom49`,
`fabber` and `factory` only, so platoons still take the units as mobile).

**`op: "load"`.** It reads `/pa/ai_tech/<folder>/<value>` from your own mod, where the
folder follows from `type` (`fabber_builds/`, `factory_builds/`, `platoon_builds/`,
`platoon_templates/`). So `{ type: "factory", op: "load", value: "my_card.json" }` needs
`pa/ai_tech/factory_builds/my_card.json` shipped alongside your `ui` folder.

- `value` must include the `.json`.
- **If that file is missing or is not valid JSON, its builds are lost.** The referee logs
  `AI file of a load mod not read, skipped:` with the path and, in brackets, the reason:
  an HTTP error status for a missing file, and `HTTP 200` for invalid JSON (`$.getJSON`
  rejects the parse). The battle starts without that file's builds. Confirm the file
  exists on disk and parses before shipping a `load`. Invalid JSON in any file under
  `/pa/ai_tech/` also logs
  `Galactic War Overhaul (GWO): AI load files not read before the hire:` once per Fight:
  GWO's early read of every load file (`gw_play/referee.js`) fails as a whole, and the
  referee reads each file a `load` names during the hire instead.
- Name it after your card ID. A name another mod also uses replaces that mod's file.
- GWO walks a loaded file like any other build file, so every descriptor of that `type`
  lands on it — your card's own, and those of every other card in the hand.
- `treeOnly: true` on a build-list descriptor keeps it off every file under `/pa/ai_tech/`
  (`aiModsInScopeOfFile`). A card that zeroes stock entries — by `replace` on
  `priority`, or by `silence` — and re-supplies them from its `load` file **needs** it, or
  it silently zeroes its own replacements and the AI builds nothing. `load` does not read
  it. `squad` reads it.
  Worked example: `<GWO>` `cards/gwaio_start_rapid.js`; reference: GWO's
  `docs/ai-pipeline.md`.

## Shipping translations

Only when the user asks for translations. The template ships none of it — no
`translations.js`, no `translations/` folder, no `modinfo.json` wiring — and the mod
works in English without it. `docs/translating.md` is the author-facing
procedure; the framework is the Mod Translations mod (`com.pa.quitch.modtranslations`),
whose README ("For mod authors") and `docs/design.md` are the authority. Most steps below
fail silently: the text just stays English. The `[ModTranslations]` log line (see
"Priority") shows which one, and invalid JSON logs an error.

1. **Dependency.** Add `"com.pa.quitch.modtranslations"` to `dependencies` in
   `modinfo.json`, beside GWO.
2. **`ui/mods/<identifier>/translations.js`**, in the loader shape from "Code rules"
   (IIFE, `try`/`catch`, `console.error`), whose body is
   `if (window.ModTranslations) { window.ModTranslations.register("<identifier>", { languages: ["de"] }); }`.
   The guard keeps the mod working when the framework is absent. That string is a
   **fourth** place the identifier must agree — it is also the folder `register` reads
   the files from. `languages` lists the `<lang>.json` files the mod ships, without
   `.json`. Without it, `register` requests every file in the locale chain, and on CEF
   each one the mod does not ship logs `ERROR CEF webview resource not found: coui://…`
   on every page. A name that is missing from the list is skipped silently. A value
   that is not an array, or one entry that is not a string matching
   `/^[a-z]+(-[a-z0-9]+)*$/i` (so not `"de.json"`, `"de_DE"`, or `""`), refuses the whole
   call: a `console.error`
   (`[ModTranslations] languages must be an array of language names …; <id> not registered`),
   no files, and no log line. Mod Translations 1.1.0 reads only `root` from the options
   and ignores `languages`, so with 1.1.0 neither mistake shows: check the list against
   the files by hand. Mod Translations 1.2.0 honours it, and its README describes it.
   The list stops only this mod's requests: GWO 7.2.0 to 7.11.4 registers without one,
   so even on Mod Translations 1.2.0 a regional locale still logs GWO's own not-found
   lines. GWO 7.12.0 registers with one, which stops them on Mod Translations 1.2.0.
3. **`scenes.global_mod_list`, and no scene list.** Add
   `"global_mod_list": ["coui://ui/mods/<identifier>/translations.js"]` beside the three
   existing scene keys. This is the one loader that does not follow the
   "every scene that needs it" rule: stock `locUpdateDocument()` runs at `document.ready`
   and stock model constructors call `loc()` eagerly and cache the result, both before
   any scene-list script. A registration from `gw_play`/`gw_start` lands after them, and
   whatever they translated stays English for the life of the page.
4. **`ui/mods/<identifier>/translations/<lang>.json`**, one per language, shaped
   `{ "English key": { "message": "…" } }`, and its `<lang>` in the `languages` list.
   A regional locale falls back to its base (`de-AT.json`, then `de.json`). An optional
   `en-US.json` catalogue is never loaded.

**Keys.** The key is the text after `!LOC:`, trimmed
(`<PA>/ui/main/shared/js/localization.js`, the `_.trim` in `loc()`), and nothing else is
normalised: case, punctuation, numbers, and `<br>` all count. Harvest every `"!LOC:…"`
literal from the user's `ui/**` rather than typing keys, and cover `summarize`,
`describe`, `hint`, `upgradeCard`'s `name`/`description`, and a deck's `name`/`tooltip`.
After **any** edit to English text, re-check that every key in every `<lang>.json` still
exists in the source — a stale key is silent. An entry whose `message` is empty, missing,
or not a string (including a bare string value, `"Bot Damage": "Bot-Schaden"`), or a key
containing `;;` or `::`, is skipped and counted `invalid`. Keep numbers and `<br>`
identical in the message. The "Adds a new slot for another technology." line that
`upgradeCard` appends (`withSlot` in `<GWO>` `shared/cards.js`) is the base game's key
(`<PA>/ui/main/_i18n/locales/<lang>/galactic_war.json`) — do not ship it, because a
translation of a shared key changes it for every mod. The base game translates it in
most locales but not in `cs-CZ`, `da`, `fi`, `hu-HU`, `no`, `pt-BR`, `ro`, `sv`, `tr-TR`,
or `uk`, where it stays English.

**Priority.** Keep `priority` above 50 (the template's 100 is right): Community Mods
loads in ascending `priority`, Mod Translations is 50, and at 50 or below the script can
run before `window.ModTranslations` exists. When two mods ship the same key the later
registration — the higher number — wins everywhere the key appears, and GWO is 200. So
ship only the user's own keys. `register` never throws, and logs one line per page:
`[ModTranslations] <id> <lng> {"languages":[…],"added":n,"replaced":n,"invalid":n}`. No
line means steps 1–3, the priority, or a refused `languages` list (its `console.error`
says so); `languages: []` is normal with the game in English (no file is loaded for it)
and otherwise means the file name, the folder, or a `languages` list without the file; a
`console.error` naming the URL means the file: `is not valid JSON` is a syntax error, and
`must hold a JSON object of entries` means valid JSON of the wrong shape (a list or a
single value).

**Unit names in translated text.** The unit's own spec decides. Read `display_name` from
`<PA>/pa_ex1/units/**` first, then `<PA>/pa/units/**`. Without `!LOC:` (`"Dox"`, `"Ant"`,
`"Colonel"`, most Titans-only units) the game shows the name unchanged in every language:
write it unchanged, and a `"Dox"` key does nothing because nothing looks it up. With
`!LOC:` (`"!LOC:Bot Factory"`, `"!LOC:Radar Jamming Station"`) the game translates it:
use the game's own wording for that language.

## Code rules

This code must parse in **Chrome 40**: PA defaults to CEF (Chromium 150), but players can
still select the old Coherent UI backend until it is dropped, and a parse error takes out the entire
screen, not just the card. Use `var`; no `let`/`const`, arrow functions, template
literals, or `class`. Do not use `String.prototype.startsWith`/`endsWith` — PA's own
polyfill ignores the position argument and returns the wrong answer; use `_.startsWith`
or `_.endsWith`. `_` (lodash), `ko`, jQuery, `api`, and `model` are globals.

`eslint.config.mjs` is the authoritative answer to "may I use X?" for language features
and built-ins: it forbids everything after ES5 and then switches back on, one at a time,
the features Chrome 40 genuinely shipped. Anything not on that list is not allowed. It
does not police browser APIs: `globals.browser` declares Web APIs that Chrome 40 lacks,
such as `fetch` and `URLSearchParams`, so ESLint accepts them and the card fails on
Coherent. Check any browser API against Chrome 40 separately. It came with the template and sits in
the mod folder alongside `package.json`, so checking a card is `npm install` once in that
folder, then `npm run lint:js`.

The `eslint-plugin-lodash` `v3` rules apply to shipped code only, because `_` is a PA runtime global the Node tooling does not have. Every non-`prefer-*` rule that the `v3` preset enables is on (it leaves `collection-ordering` and `no-unbound-this` off). Of the `prefer-*` rules only `prefer-get`, `prefer-includes`, and `prefer-startswith` are kept, since there the lodash method stands in for a post-ES5 feature Chrome 40 lacks; the other fourteen are off as style preferences over ES5 equivalents. ESLint is held at **9.x**: `eslint-plugin-lodash` calls `context.getSourceCode`, which ESLint 10 removed. `eslint-plugin-es-x` is held at 9.x for the same reason (its 10.x needs ESLint >= 10.6).

The loader files (`tech_cards.js`, `start_cards.js`, `decks.js`, `specs.js`) are each
one immediately invoked function, `(function () { ... })();`, and wrap their body in
`try`/`catch` and `console.error` the failure. Keep both: every mod shares one scope per
scene, so a top-level name can collide, and a throw there breaks the whole scene with no
visible cause. `tech_cards.js` and `specs.js` do their work inside a `requireGW`
callback, which RequireJS runs after the outer `try` has returned, so each callback has a
second `try`/`catch` of its own. Keep it, and put any code you add inside it.

## When something here disagrees with the game

GWO is the authority, not this file and not the guide. Its `docs/tech-cards.md` holds
the card contract, the `model.gwo*` list, and the loadout bank rules; its
`test/modder_api.test.js` (checkout or `master` only) pins the surface you write a card against — the helper names
in `shared/cards.js`, the unit and group keys, `deal`'s arguments. If a card behaves
unexpectedly, read that test before assuming the template is wrong: it says what GWO
actually guarantees today.

## Checking the work

There is no test suite — validation is in-game, and `docs/testing.md` is the procedure (launch with `--devmode` and `--webview-port=9999`, watch the
Console of Chrome or Edge DevTools attached through `chrome://inspect`, deal the card from the `X` panel, then build the units in a
GW battle — a skirmish or sandbox game uses stock specs, so it cannot show a card's
effect). The panel's give-card box finds IDs in `model.gwoCards`, which `gw_play` rebuilds
as the registered cards plus every GWO loadout plus the war's deck
(`shared/deal.js:setupGwoCards`). The same page also lists the messages PA prints
normally, so you do not mistake them for a fault. `docs/troubleshooting.md` maps each
silent failure to its cause.

Before handing back, check: no placeholder left anywhere (`YOUR_…`, `UNIT_PATH`,
`AFFECTED_UNIT_PATH_1`, `AND_SO_ON`, `PNG_FILE_NAME`, `CHOSEN_LINE_HERE`, `!LOC:…HERE`,
`!LOC:TEXT TO SHOW WHEN CARD IS LOCKED`, `your_mod_id`, `YOUR-DECK-ID` and
`!LOC:ONE LINE DESCRIBING THE DECK.` in `decks.js`, `com.pa.YOURNAME.MODNAME` anywhere
(including the `bank.js` address in a loadout card's `define`), and in `modinfo.json`
`CHANGE THIS`, `DESCRIBE THEM/THE THEME`, `YOUR NAME HERE`, and, before a release, `#.#.#`,
`yyyy-mm-dd`, `THREAD_ID`, `SOME_PUBLIC_URL_HERE`, `GITHUB_NAME`, and `REPOSITORY_NAME`);
a tech card's `deal` returns a chance above `0` that does not depend on its optional
fourth argument `rng` (only `params`
may be random, and a card drawing at all should use `rng` when it is given, with a
fallback when it is not, as `docs/advanced.md` shows: the `X` panel and the co-op AI's
`chanceOf` call `deal` without it, so an
unguarded `rng.…` call throws there); the card ID is registered in the right list; and the
identifier is the same in all three places — four when the mod ships translations, where
every key in every `<lang>.json` must also still match a `!LOC:` literal in the source.

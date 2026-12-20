# CONTRIBUTING.md

This file gives guidance to Claude Code (claude.ai/code) and to human contributors who
change the code in this repository.

**Authoring compared with maintaining.** This file covers changes to the template itself.
`CLAUDE.md` covers the other job, which is writing a real card for a user against their PA
install. `CLAUDE.md` travels with the repo when the user copies it into `client_mods`.
Read `CLAUDE.md` when the user writes a card. Keep the two files consistent when GWO
changes its card contract or its op behaviour.

The repo root is also the mod root, so the release ZIP _is_ the folder that the author
copies into `client_mods`. `CLAUDE.md`, `README.md`, `docs/`, the lint tools, and
`.prettierrc` are all in that ZIP. The audience takes the ZIP instead of cloning the repo, and the checker
works only because it sits beside `ui/`. This file is the one document that
`.gitattributes` still marks `export-ignore`, because it is about a change to the
template, not about writing a card.

## What this is

New-GW-Cards (repo `Quitch/New-GW-Cards`) is a **template, or starter kit**. It is not a
finished mod. It gives third-party authors a skeleton to copy and rename. They then
release their own new Galactic War loadouts and tech cards for Planetary Annihilation:
TITANS.

GW-AI-Overhaul (GWAIO/GWO) is a required dependency. `modinfo.json` declares
`"dependencies": ["com.pa.quitch.gwaioverhaul"]`, and every card calls `require` on GWO's
shared modules (`shared/cards.js`, `shared/units.js`, `shared/unit_groups.js`). The
template therefore works only when GWO is installed. This repo is the sibling of GWO. The
GWO workspace (`GW-AI-Overhaul`) is the authoritative source for card examples, for unit
IDs, and for the `referee.js` and AI-mod runtime that the cards use.

This repo, like GWO, contains plain JS and JSON that the game's embedded browser loads.
That is CEF (Chromium 150) by default, but players can still select the old Coherent UI
(Chrome 40), so the code must parse there.
There is **no build step, no transpile step, and no bundler**. The only tooling is ESLint
(`package.json` and `eslint.config.mjs`). Unlike GWO, this repo has **no test harness**.
You do the other validation by hand, in the game, with Chrome or Edge DevTools. See
"Testing" below.

## The template is full of placeholders — that is by design

The purpose of the repo is that an author copies the whole repo into their PA
`client_mods/` folder, renames it, and completes the blank values. Authors normally copy
the release ZIP. The values below are intentional placeholders that a real mod replaces.
They are **not** faults to correct in this repo:

- `com.pa.YOURNAME.MODNAME` — the mod identifier. It appears in `modinfo.json`, in the
  `ui/mods/com.pa.YOURNAME.MODNAME/` directory name, and in the `coui://` scene URLs. The
  author must change all three together and keep them the same. See "Preparing the mod"
  in `docs/setup.md`.
- `YOUR NAME HERE`, `#.#.#`, `yyyy-mm-dd`, `CHANGE THIS` in `display_name`,
  `DESCRIBE THEM/THE THEME` in `description`, and the `THREAD_ID`, `SOME_PUBLIC_URL_HERE`,
  `GITHUB_NAME`, and `REPOSITORY_NAME` placeholders in the `forum`, `icon`, and `github`
  values of `modinfo.json`.
- `!LOC:TEXT TO SHOW WHEN CARD IS LOCKED`, the `hint` in `start_card_id.js`.
- `your_mod_id` — the `LS_KEY` in `bank.js`. It is the localStorage key for unlocked
  loadouts.
- `YOUR_CARD_ID_*`, `YOUR_LOCKED_LOADOUT_ID_*`, `YOUR_UNLOCKED_LOADOUT_ID_*`,
  `YOUR_PREFIX_start_`, `UNIT_PATH`, `AFFECTED_UNIT_PATH_1`, `AND_SO_ON`, `PNG_FILE_NAME`,
  `CHOSEN_LINE_HERE`, and the `!LOC:...HERE` strings. The three example card files
  `start_card_id.js`, `tech_card_id.js`, and `unit_upgrade_card_id.js` are also
  placeholders. The author renames them to `PREFIX_EFFECT_UNITTYPE.js`, for example
  `mym_damage_bots.js`. Never use a `gwc_`, `gwaio_`, `nem_`, or `tgw_` prefix in an
  example: those are the stock and GWO card namespaces, and of two same-named card files the game silently
  loads only the one from the mod with the higher `priority`. GWO (priority 200) beats
  this template (priority 100), so GWO's copy wins, not the author's
  (`gwc_damage_bots.js` is a real stock card, and GWO ships its own copy).

When you edit this repo, change only the template and the scaffold. Do **not** replace a
placeholder with a real value, because that would make the template into one specific mod.
When the user writes a real card _from_ this template, completing the placeholders is the
whole job.

## Layout

The repo root **is** the mod root. `modinfo.json` and `ui/` sit at the top level, and the
author copies the whole folder. The copy therefore carries `CLAUDE.md`, the authoring
guide named above, and the lint tools with it. PA cannot see the other files in the root
(`package.json`, `eslint.config.mjs`, `.prettierrc`, `README.md`, `docs/`, `LICENSE`, and
this file). PA reads only `modinfo.json` and the files that its `scenes` block names.

The author guide is `README.md` plus the pages in `docs/`. `README.md` is the landing
page and holds the only contents list. Each page in `docs/` covers one topic, opens with a
line that says who needs it, and ends with a navigation footer. The pages are in three
tiers:

1. The basics path (`setup.md`, `reading-card-files.md`, `first-card.md`, and
   `testing.md`). A new author reads these pages in order.
2. The reference pages for making cards.
3. The advanced pages.

Keep the basics pages free of advanced concepts, such as `tag`, races, AI ops, decks,
and translations. A link to one of them is permitted. Document a new feature on the
reference or advanced page where it belongs, never on the basics path. Add each new
page to the contents in `README.md`.

There are two separate trees in `ui/`:

- `ui/main/game/galactic_war/cards/*.js` — the **card definitions**. This path shadows the
  card directory of the base game. `tech_card_id.js` is the tech-card template. The game
  deals a tech card during play, and the card then appears on the board.
  `unit_upgrade_card_id.js` is the same family, written through `gwoCard.upgradeCard`. It
  is the single-unit shape, it improves one unit that the player already holds, and
  `requires` controls it. `start_card_id.js` is the loadout, or start-card, template. The
  player chooses a loadout on the screen before the game, and a loadout can be unlockable.
  GWO's `docs/tech-cards.md` prescribes the two factory shapes for new cards of those
  families. An object literal stays correct for every other card.
- `ui/mods/com.pa.YOURNAME.MODNAME/*.js` — the **loader and registration scripts**. The
  `scenes` block in `modinfo.json` injects them for each scene. They push the card IDs of
  the author into GWO's `model.gwo*` arrays, so that GWO finds them:
  - `start_cards.js` (`gw_start`, `gw_play`, `gw_coop_per_player_loadout`) →
    `model.gwoNewStartCards` (locked), `model.gwoStartingCards` (unlocked) and
    `model.gwoLoadoutBanks` (the location of the `bank.js` of this mod). It can also use
    `model.gwoStarCardsWhichBreakAllies`, for loadouts that an allied commander cannot
    work with, and `model.gwoLoadoutsAiCannotUse`, for loadouts that a co-op AI player
    cannot use. GWO never creates those arrays, so the loader must create each one if it
    is absent.
  - `tech_cards.js` (`gw_play`) → `model.gwoCards` (the
    deck) and `model.gwoCardsToUnits` (the unit associations for the tooltip). It can also
    use `model.gwoCardsWithoutTooltip`, for tech cards that must show no affected-units
    tooltip, and `model.gwoReplicateCards`, for cards that GWO's Replicate stars offer.
  - `specs.js` (the `gw_play` scene) → `model.gwoSpecs`. Use it for a file that a card
    gives to a unit that does not already use it: a file borrowed from another unit, or
    one that no unit uses, such as the Ares stomp. GW copies every file that a player's
    units reference, so only such a file needs listing.
  - `decks.js` (`gw_play`, `gw_start`) → `model.gwoDecks`,
    a deck of the mod's own for the Techs picker. It ships commented out. See
    `docs/decks.md`.
  - `bank.js` — an AMD module written with `define()`. `start_card_id.js` calls `require`
    on it and gives it to `gwoCard.loadout` as the `bank`. It stores unlocked loadouts
    under a `localStorage` key that is private to the mod, so that removal of the mod does
    not give a 404 for the loadout list of the base game.

The `scenes` block in `modinfo.json` is the real list of entry points. The game loads only
the files listed there, and every URL must match the mod `identifier`. **Each scene gets a
new `model` page.** A loader must therefore appear under every scene that needs its data.
That is why `start_cards.js` appears three times and `decks.js` twice. A loader appears
only under the scenes that read its data, as the scene table in GWO's `docs/tech-cards.md`
lists them: `model.gwoCards`, `model.gwoCardsToUnits`, `model.gwoCardsWithoutTooltip`,
`model.gwoReplicateCards`, and `model.gwoSpecs` are read only in `gw_play`, and
`model.gwoDecks` only in `gw_start` and `gw_play`. If you register loadouts only in
`gw_start`, they are absent from the `gw_play` treasure pool, so the game can never award
them, and they are also absent from the co-op loadout picker.

### Translations

The template deliberately ships no translation scaffold. There is no `translations.js`
and no `translations/` folder, and `modinfo.json` has no `global_mod_list` entry and no
dependency on Mod Translations (`com.pa.quitch.modtranslations`). This was the decision
on issue #8, on 2026-09-17: the documents give the author the steps, and a mod that ships
no translations carries nothing extra. Do not add the scaffold.

Three places describe the steps: `docs/translating.md`, the `CLAUDE.md` section "Shipping
translations", and the "If you ship translations, also:" block of `docs/checklist.md`.
Keep those three consistent with each other. The README of Mod Translations, and its
`docs/design.md` for the log line, are the authority on how the framework behaves, so keep
them consistent with them too: the `priority` of 50, the `global_mod_list` rule, the key
format, the `languages` option of `register`, and the format of the `[ModTranslations]`
log line. A `translations.js` is the one loader that goes under `global_mod_list` and
under no scene, which is the opposite of the rule above.

## Card contract

Cards are AMD modules (`define([deps], function(...) {...})`). Each returns an object with
GWO's fixed card shape. See "The contract" in GWO's `docs/tech-cards.md` for the
authoritative list, and GWO's `scripts/validate/cards-contract.js` for its validator. The
templates here follow it:

- `visible`, `describe`, `summarize`, `icon`, `deal`, `buff`, and `dull` are always
  present. A tech card also carries `audio` and `getContext`. A start card carries `hint`
  in place of those two. `keep`, `discard`, and `releaseContext` are optional and almost
  unused. GWO replaces PA's dealer, so GWO never calls `discard`. It calls
  `keep(deal, context)` and `releaseContext(context)` only from `dealCard` in
  `shared/deal.js` and from `gw_start/war_generation.js`, which deal one card on its own:
  the `X` panel, a co-op AI player's factory card, and a loadout. `chooseCards` in
  `gw_play/cards_dealer.js`, which deals every hand, calls neither.
- `deal(system, context, inventory, rng)` controls distribution and returns `{ chance }`.
  A tech card calculates a chance. A start card passes the work to `gwoCard.startCard`.
  `rng` is the seeded stream of the card, and it is optional, so a card that draws falls
  back to `_.sample` when it is absent. GWO's own docs require
  `gwoCard.uniqueValue(rng)` in place of `Math.random()` for a `unique` marker, and
  `params.unique` makes GWO's `hasCard` treat the card as not held, so it is only for a
  card that a player may hold more than once. `docs/advanced.md` ("Randomness in
  `deal`") states this, and also reserves `params.id` and `params.allowOverflow`, which
  GWO reads; keep the two consistent. They also require that `chance`
  never depends on `rng`, because the dealer calls `deal()` many times for each hand as a
  test. Only `params` may depend on `rng`.
- `buff(inventory)` applies the card. It uses `inventory.addUnits(...)` with unit paths,
  GWO unit IDs, or group IDs. It uses `inventory.addMods(...)` for unit-spec stat mods,
  which have the shape `{file, path, op, value}`. It uses `inventory.addAIMods(...)` for
  AI build-order descriptors, which have the shape
  `{type, op, toBuild, idToMod, value, refId, refValue, matchAll, treeOnly}`. `unset`
  carries no `value`. `silence` carries only `type`, `op`, `value`, and the optional
  `treeOnly`, and its `value` is an object `{builders, except}`. `widen` carries the
  same labels, and its `value` is an object `{type, also}` of two unit type names. The comments in the
  templates document the op tables and the meaning of each field. GWO applies spec mods in
  `gw_play/referee_game_files.js` and AI mods in `gw_play/referee_ai.js` (`applyAiMods`).
- A spec mod whose `value` is a **file name** needs a second mod with `op: "tag"`, on the
  same `file`, written after it, at the path where the file name now sits
  (the new entry's own field after a `push` to `tools`, such as `tools.1.spec_id`). The file must also be reachable, or listed in
  `model.gwoSpecs`. This is a silent failure. `docs/changing-units.md`, `CLAUDE.md`, and
  the comments in `tech_card_id.js`, `start_card_id.js`, `unit_upgrade_card_id.js`, and
  `specs.js` all warn about it. Keep those warnings consistent with each other, and with GWO's
  `docs/specs.md`.
- **A loadout ID that is registered with no card file of that name cannot be used.** GWO
  logs `Start card failed to load: <id>` and war setup carries on. If the player picks
  that loadout, war creation fails and GWO shows its error message. Until GWO
  v7.4.1 the same mistake stopped war generation completely (verified in the game on
  2026-08-11 against GWO DEV v6.10.1). The supplied `start_cards.js` therefore registers
  no loadouts. Its two `push()` calls are empty, and the example IDs are in comments above
  them. This reverses the earlier rule, which kept live placeholder IDs in the lists and
  told the author to delete them. Those IDs cost every new author four console errors and
  a cleanup step. The same reasoning keeps `tech_cards.js` empty (its live placeholder IDs
  logged three `GWO card failed to load` errors) and the `model.gwoLoadoutBanks` block in
  `start_cards.js` commented out (once the author renames the `ui/mods/` folder, its
  placeholder path logs `Loadout bank failed to load` on all three screens). The
  `eslint-disable-next-line no-unused-vars` above the `tech_cards.js` and `specs.js`
  callbacks exists only because their lists are empty, and the comments tell the author to
  delete it once a list uses `gwoUnit`. Keep the lists empty. Keep the example inside a
  comment, not inside the call. An author who removes the comment marks from only some
  entries inside the call leaves a trailing comma, which Chrome 40 cannot parse. These
  places state the rule. Keep them consistent: `docs/loadouts.md` (the blockquote under
  `model.gwoStartingCards`, and the bank steps), `docs/checklist.md` (the loadout item),
  `docs/testing.md` (the "failed to load" entries), `docs/troubleshooting.md`,
  `docs/first-card.md` (step 3), `docs/tech-cards.md` (`model.gwoCards`),
  `docs/changing-units.md` (`model.gwoSpecs`), `CLAUDE.md` ("Setting the mod up" and
  "Registering a card"), the header comments in `start_cards.js`, `tech_cards.js`, and
  `specs.js`, and step 4 of the header in `start_card_id.js`.
- **Which races a tech card is offered to** is stated in full once, in
  `docs/tech-cards.md` ("Which races get an upgrade card"): an ID with `_upgrade_` (other
  than `_upgrade_subcommander` and `_upgrade_ubercannon`) reaches MLA alone unless its
  `model.gwoCardsToUnits` entry names race units or has `races`, and that includes a card
  with no entry. GWO's `raceCanDeal` in `shared/cards_deal_helpers.js` is the code, and
  its `upgradeMods` keeps the same cards' changes off add-on units. These places restate
  part of it and link to that section. Keep them consistent:
  `docs/tech-cards.md` (`model.gwoCardsToUnits`), `docs/race-cards.md` (the opening
  section, the paragraph on changes that stay on the stock unit, the `_upgrade_` warning,
  and step 2), `docs/first-card.md` (step 1), and `docs/troubleshooting.md`. A loadout's
  `races` is a separate rule, in `docs/loadouts.md`.
- **Without a `model.gwoLoadoutBanks` entry a locked loadout still unlocks**, into GWO's
  `gwaio_bank` (`gw_play/treasure_loadouts.js`), which both unlock checks read
  (`shared/loadouts.js`). The cost is that the unlock outlives the mod. A Guardian win is
  banked by GWO directly, so `gwoCard.loadout`'s `bank` is not how an unlock is recorded.
  These places state the rule. Keep them consistent: `docs/loadouts.md` (the bank steps
  and `model.gwoLoadoutBanks`), `docs/checklist.md` (the loadout item),
  `docs/troubleshooting.md` (the two loadout entries), `CLAUDE.md` ("Setting the mod up",
  step 5), and the comments in `start_cards.js` and `start_card_id.js`.
- `dull(inventory)` runs after the `buff` of every card, each time the game works out the
  player's units, and removes the units that the card forbids. It must never list the
  units that `buff` adds, or the player never gets them. A start card writes neither
  `buff` nor `dull`.
  `gwoCard.loadout(CARD, {bank, start, apply, dulls})` returns both, and the template
  gives them directly to the card.

For complete examples, refer the author to the GWO card directory
(`GW-AI-Overhaul/ui/main/game/galactic_war/cards/`). Do not invent examples.

**GWO is the authority on all of this.** Its `docs/tech-cards.md` documents the card
contract and the third-party interface. Its `test/modder_api.test.js` fixes that
interface: the `model.gwo*` globals, the helper names in `shared/cards.js`, the keys in
`units.js` and `unit_groups.js`, and the arguments of `deal`. When GWO changes any of
them, GWO is expected to update this repo at the same time. Read that test first when the
template and the game disagree.

## Conventions

- The game code in this repo runs in PA's embedded **Chrome 40**. `ecmaVersion: 6` is a
  parser setting, not the policy. The policy comes from the `restrict-to-es5` rule of
  `eslint-plugin-es-x`, applied to `**/ui/**/*.js`. The tree is at `ui/**`, beside the
  config, and the `**/` prefix protects against an author who puts their renamed copy
  inside another folder. The config then permits again, one rule at a time, the post-ES5
  features that Chrome 40 really contains. Each of those rules names the Chrome version
  that added the feature. **That list of permitted features is the authoritative answer to
  "may I use X in a card?" for language features and built-ins. A feature that is absent
  from it is forbidden.** It says nothing about browser APIs: `globals.browser` declares
  Web APIs that Chrome 40 lacks, such as `fetch` and `URLSearchParams`, so check those
  against Chrome 40 by hand. The config
  forbids everything first and then permits, so it also catches a missing _builtin_, such
  as `Object.assign` or `Array.from`. A missing builtin fails at call time rather than at
  parse time, so a syntax-only check does not find it. The config restates these bans with
  their reasons: `let` and `const` (Chrome 41, and its block scoping does not conform to
  the specification, so use `var`), block-scoped function declarations, and
  `String.prototype.startsWith` and `String.prototype.endsWith` (PA's own polyfill takes
  one argument, drops the position argument without a message, and returns the wrong
  answer, so use `_.startsWith` or `_.endsWith`). The config also declares the known engine globals
  (`api`, `model`, `_`, `requireGW`, `ko`, and the browser, jquery, and amd sets).
- The ESLint config is a flat config. It uses `js/recommended` and
  `curly: ["error", "all"]`, and it applies the Prettier config last to disable rules that
  conflict. To run it, use `npm install`, then `npm run lint:js`. `package.json` pins the
  six lint dependencies (`eslint`, `@eslint/js`, `eslint-config-prettier`,
  `eslint-plugin-es-x`, `eslint-plugin-lodash`, and `globals`) with caret ranges.
  The `eslint-plugin-lodash` `v3` rules apply to `ui/**` only, with every
  non-`prefer-*` rule that the preset enables on (it leaves `collection-ordering` and
  `no-unbound-this` off) and, of the `prefer-*` rules, only `prefer-get`,
  `prefer-includes`, and `prefer-startswith` kept (there the lodash method stands in
  for a post-ES5 feature Chrome 40 lacks). ESLint is held at 9.x because that plugin
  calls `context.getSourceCode`, which ESLint 10 removed, and `eslint-plugin-es-x` is
  held at 9.x for the same reason (its 10.x needs ESLint >= 10.6). It also sets `"type": "module"`,
  so that Node loads the ESM file `eslint.config.mjs`. That config file is the only `.js`
  file that Node itself runs. ESLint only parses the game code, as
  `sourceType: "script"`, and Node never runs it.
- The loader scripts (`start_cards.js`, `tech_cards.js`, `decks.js`, `specs.js`) are
  each one immediately invoked function, `(function () { ... })();`, so that they declare
  nothing in the shared scene scope. Inside it they put their body in a `try`/`catch`
  block that sends failures to `console.error`. Keep both patterns. A throw in a loader
  would break the scene in the game and show no cause. `tech_cards.js` and `specs.js` do
  their work in a `requireGW` callback, which RequireJS runs on a later turn, after the
  outer `try` has returned. So each callback has its own `try`/`catch` with the same
  `New GW Cards:` line. The outer one still catches an error in the `requireGW` call
  itself.
- LICENSE is public domain (Unlicense).
- The audience of this mod is people who may know nothing about code. The mod must guide
  the user at every step. Write many more comments, in much more detail, than is normal,
  and write all of them in plain English.

## Testing (manual, in-game)

There is no automated test suite. Follow `docs/testing.md`.
Start PA with `--devmode` and `--webview-port=9999` (`--coherent_port` is its deprecated
alias), enable the mod, attach Chrome or Edge DevTools through `chrome://inspect` to
`localhost:9999`, and watch the Console.

`docs/testing.md` lists the errors that PA prints in normal operation. On CEF these are
two `Failed to load resource` errors on the start scene: a 503 from
`services.planetaryannihilation.net/messages/` and a 404 for a YouTube thumbnail, both
requested by stock `start.js`, and stock `start.js`'s own `fetchAnnouncements failed`
when the announcements feed does not load. On Coherent they are an
`Uncaught TypeError: undefined is not a function` and a deprecation warning about
synchronous XHR, each up to once for each scene. Never point modern DevTools at a
Coherent client: that can kill the Coherent host process. It also lists GWO's
`Warning: File not found in mod`, followed by the change that GWO skipped, which is
expected whenever a card changes a unit that the player does not own. The list exists so
that a reader does not take these messages for real failures.

`docs/testing.md` documents separate manual procedures for the two card types. For start cards,
check the loadout screen and the localStorage key that `LS_KEY` sets in `bank.js`. For
tech cards, deal the card through the `X` panel, then build the changed units in a GW
battle. A skirmish or sandbox game uses the stock specs, so it cannot show a card's
effect.

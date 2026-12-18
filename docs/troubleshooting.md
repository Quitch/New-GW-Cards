# Troubleshooting

**Who needs this page:** any mod whose card does not work as expected.

Most mistakes in a card mod fail without a message. Find your symptom below, and check
each cause in turn. Most causes link to the details.

Before you start, run the [checker](setup.md#installing-the-checker-recommended). Keep
the DevTools Console open, as [Checking and testing your mod](testing.md#setting-up)
describes. That section also lists the messages that PA prints in normal play. Those
messages are not faults.

## Messages you may see

Some mistakes do show a message in the Console. Each message below contains the text
shown. Find yours, and follow the link for the details.

| Message                                                       | Normal?    | What it means                                                                                                                                                                                               |
| ------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Failed to load resource: the server responded with a status` | Main menu  | The main menu's news and video panels print it. Anywhere else, check the address beside it: if it is one of your files, that file is missing. See [Setting up](testing.md#setting-up).                      |
| `404 (Not Found)` on every screen                             | Sometimes  | If your mod ships translations, Mod Translations asked for a file that you do not ship. It is harmless. See [The `languages` list](translating.md#the-languages-list).                                      |
| `fetchAnnouncements failed`                                   | Main menu  | The main menu's news panel prints it when the news does not load. See [Setting up](testing.md#setting-up).                                                                                                  |
| `Failed loading`                                              | Sometimes  | Normal for an address under `coui://download/`. For one of your own files: that file is missing, or the `scenes` addresses in `modinfo.json` and your `ui/mods/` folder name disagree.                      |
| `Uncaught TypeError: undefined is not a function`             | Yes        | Only PA's old browser (`--ui-backend=coherent`) prints it, on every screen. See [Setting up](testing.md#setting-up).                                                                                        |
| `Synchronous XMLHttpRequest on the main thread is deprecated` | Yes        | Only PA's old browser (`--ui-backend=coherent`) prints it, on every screen.                                                                                                                                 |
| `Warning: File not found in mod`                              | Usually    | A card changed a unit that the player does not own. It is a fault only when the player should own it. See [Setting up](testing.md#setting-up).                                                              |
| `GWO card failed to load:`                                    | No         | A tech-card ID has no card file of that name, or the file has a typing mistake. The ID can also be a loadout's, from the player's hand or, in co-op, a loadout list.                                        |
| `Start card failed to load:`                                  | No         | The same, for a loadout. See [`model.gwoStartingCards`](loadouts.md#modelgwostartingcards--unlocked-loadouts-in-start_cardsjs).                                                                             |
| `Uncaught Error: Script error for: cards/`                    | No         | A card file did not load. It can appear as well as one of the two messages above.                                                                                                                           |
| `is invalid or missing from model.gwoCardsToUnits`            | No         | A tech card is in neither `model.gwoCardsToUnits` nor `model.gwoCardsWithoutTooltip`. See [the tooltip lists](tech-cards.md#modelgwocardstounits--tech-card-tooltips-in-tech_cardsjs).                      |
| `Loadout bank failed to load:`                                | No         | The `path` in `model.gwoLoadoutBanks` does not lead to your `bank.js`. Check the identifier in it. See [`model.gwoLoadoutBanks`](loadouts.md#modelgwoloadoutbanks--where-your-bank-lives-in-start_cardsjs). |
| `New GW Cards:`                                               | No         | One of your loader files stopped with an error. The rest of the message says why.                                                                                                                           |
| An op name and a colon, such as `multiply:` or `tag:`         | No         | A change to a unit stat found the wrong kind of value, or no value. The message names the change. See [Change unit stats](changing-units.md#change-unit-stats--inventoryaddmods).                           |
| `Invalid operation in mod`                                    | No         | A change to a unit stat has a misspelled `op`. See [Change unit stats](changing-units.md#change-unit-stats--inventoryaddmods).                                                                              |
| `Invalid mod: op`                                             | No         | A change to a unit stat has no `path`, and its op needs one. See [Change unit stats](changing-units.md#change-unit-stats--inventoryaddmods).                                                                |
| `Invalid selector in mod`                                     | No         | A `[layer=…,channel=…]` part of a `path` is written wrongly. See [Change unit stats](changing-units.md#change-unit-stats--inventoryaddmods).                                                                |
| `AI file of a load mod not read, skipped:`                    | No         | A `load` names a file that is missing, or one that is not valid JSON (the brackets at the end say `HTTP 200`). See [`load`](ai-build-orders.md#loading-a-ready-made-build-file--load).                      |
| `AI load files not read before the hire`                      | No         | Usually a file in a mod's `pa/ai_tech/` folder is not valid JSON. If a card loads that file, the message above follows and names it.                                                                        |
| `Invalid AI file type in load mod`                            | No         | A `load` has no `type`, or a wrong one. See [Change what your Sub Commanders build](ai-build-orders.md).                                                                                                    |
| `GWO card` and `threw in`                                     | No         | A card stopped with an error. With GWO v7.13.0 or earlier, `gwoCard.navigationScale` is one cause. See [Change unit stats](changing-units.md#change-unit-stats--inventoryaddmods).                          |
| `Invalid AI mod operation`                                    | No         | An AI change has a misspelled `op`, or uses `widen` with GWO v7.13.0 or earlier. See [Change what your Sub Commanders build](ai-build-orders.md).                                                           |
| `applyAiMods: op threw`                                       | No         | An AI change is missing a label that it needs, for example a `silence` with no `value`. See [Change what your Sub Commanders build](ai-build-orders.md).                                                    |
| `[ModTranslations]` with `"languages":[]`                     | In English | Normal in English. Otherwise, your file was not found, or the `languages` list in `translations.js` leaves it out. See [Testing your translations](translating.md#testing-your-translations).               |
| A red error that names one of your translation files          | No         | `is not valid JSON`: a typing mistake. `must hold a JSON object of entries`: the file is not wrapped in `{ }`. See [Testing your translations](translating.md#testing-your-translations).                   |
| `languages must be an array of language names`                | No         | A name in the `languages` list in `translations.js` is not a language name, for example `"de.json"`. None of your translations load. See [The `languages` list](translating.md#the-languages-list).         |

Most other mistakes show no message at all. The rest of this page lists them by symptom.

## Nothing from the mod appears at all

- The `scenes` addresses in `modinfo.json` and the folder name under `ui/mods/` do not
  use the same identifier. See
  [Preparing the mod](setup.md#preparing-the-mod).
- The mod is not enabled in **Community Mods**, or Galactic War Overhaul is not
  installed. See [What you need](../README.md#what-you-need).

## A war does not start with my loadout

- The loadout's ID is in `start_cards.js`, but there is no card file with exactly that
  name, or the file has a typing mistake. The Console shows
  `Start card failed to load:` and the ID. See
  [`model.gwoStartingCards`](loadouts.md#modelgwostartingcards--unlocked-loadouts-in-start_cardsjs).

## My card is never found, even by the test panel

- The card's ID is not in `model.gwoCards` in `tech_cards.js`. See
  [`model.gwoCards`](tech-cards.md#modelgwocards--your-tech-card-deck-in-tech_cardsjs).
  A card that is only in `model.gwoReplicateCards` is never found by the test panel. See
  [Cards for the Replicate stars](advanced.md#cards-for-the-replicate-stars--modelgworeplicatecards-in-tech_cardsjs).
- The ID in `tech_cards.js` and the file name are different. The ID is the file name
  without `.js`, letter for letter.
- The card file has a typing mistake. The Console shows `GWO card failed to load:` and
  the ID. The [checker](setup.md#installing-the-checker-recommended) finds most of these.

## The test panel gives me a card, but not mine

- The ID starts with `gwc_`, `gwaio_`, `nem_`, or `tgw_`, and GWO has a card of that name.
  The game then normally uses GWO's file of that name, not yours, so the panel finds the ID and deals GWO's card. See
  [Naming and registering your card](tech-cards.md#naming-and-registering-your-card).

## The test panel gives me the card, but a war never offers it

- `deal` returns a chance of `0`. The example card starts at `0`. See
  [`deal`](deal.md).
- The card needs a unit that the player does not have yet: `requires` in
  `gwoCard.upgradeCard`, or a check in `deal`. Play until the player has that unit, or
  test the check directly.
- The ID contains `_upgrade_`, and you play as a race other than MLA. See
  [Which races get an upgrade card](tech-cards.md#which-races-get-an-upgrade-card).
- The card's `model.gwoCardsToUnits` entry names units that the player's race does not
  have, or a race or add-on unit is misspelled. See
  [Cards for another race or an add-on](race-cards.md).

## A Replicate star never offers my card

- GWO is v7.13.0 or earlier. Those versions have no Replicate stars, and ignore
  `model.gwoReplicateCards`.
- The war has no Replicate star. GWO places them only when it creates a war, and only when
  the Replicate AI mod is enabled and the war is larger than Small. Start a new war after
  you enable the mod or update GWO.
- The card's ID is not in `model.gwoReplicateCards` in `tech_cards.js`, or it is
  spelled differently from the file name. The Console shows `GWO card failed to load:`
  and the ID when the file is missing or has a mistake.
- `deal` returns a chance of `0`, or the card's `model.gwoCardsToUnits` entry names units
  that the player's race does not have, as for any other card.

## The card's picture is blank

- The `icon` names a file that is not in PA's tech icon folder. See
  [`summarize`, `describe`, `icon`](tech-cards.md#summarize-describe-icon--name-description-picture).

## The card's tooltip is missing, or GWO warns about tooltip data

- The card is in neither `model.gwoCardsToUnits` nor `model.gwoCardsWithoutTooltip`. See
  [`model.gwoCardsToUnits`](tech-cards.md#modelgwocardstounits--tech-card-tooltips-in-tech_cardsjs).
- Every card lost its tooltip at the same time. A race table name in `tech_cards.js` is
  misspelled, and the error stops the whole list. See
  [Name the unit](race-cards.md#1-name-the-unit).

## The card is in my hand, but the units do not change

- You tested in a skirmish or a sandbox game. Cards apply only inside Galactic War. See
  [Testing tech cards](testing.md#testing-tech-cards).
- The Console shows `Warning: File not found in mod` for a unit that the player owns. The
  path is misspelled, or a file that you borrowed from another unit is not listed in
  [`model.gwoSpecs`](changing-units.md#modelgwospecs--extra-unit-files-to-change-in-specsjs).
- The value is not in the unit's file, and the op is `multiply`, which does nothing when
  the value is missing. See
  [Change unit stats](changing-units.md#change-unit-stats--inventoryaddmods).
- The change writes a file name, such as a weapon, and has no `tag` after it. The new
  weapon works, but no other card applies to it. See
  [Whenever your value is a file name, `tag` it](changing-units.md#whenever-your-value-is-a-file-name-tag-it).
- The card's `dull` lists a unit that its own `buff` gives. See
  [`dull`](tech-cards.md#dull--units-the-card-forbids).

## My Sub Commanders do not build what my card gives them

- A `load` file is missing. While the war screen prepares the battle, the Console shows
  `AI file of a load mod not read, skipped:` and the path. See
  [Loading a ready-made build file](ai-build-orders.md#loading-a-ready-made-build-file--load).
- A `toBuild` or builder name is not in the AI's files, an op is missing a label that it
  needs, or the op does not work with that `type`. See
  [Change what your Sub Commanders build](ai-build-orders.md).
- A change that stops the AI's own builds also stops your loaded ones. See
  [When your card replaces builds](ai-build-orders.md#when-your-card-replaces-builds--treeonly).

## A locked loadout never unlocks

- The ID does not contain `_start_`, so a Guardian planet never offers it. See
  [Loadout IDs](loadouts.md#loadout-ids).
- `start_cards.js` is missing from the `gw_play` list in `modinfo.json`, so the war does
  not know the loadout. See [Understanding the pieces](setup.md#understanding-the-pieces).
- The loadout's `races` list leaves out the player's race. See
  [`races`](loadouts.md#races--the-races-that-can-use-a-loadout).
- You wrote the ID into your `LS_KEY` by hand, as
  [Testing loadouts](testing.md#testing-loadouts) describes, and the loadout stays locked.
  GWO reads your `LS_KEY` only through `model.gwoLoadoutBanks`, so the entry is missing,
  still has its comment marks, or its `path` is wrong. See
  [`model.gwoLoadoutBanks`](loadouts.md#modelgwoloadoutbanks--where-your-bank-lives-in-start_cardsjs).

## A loadout unlocks, but its ID is not under my `LS_KEY`

- `model.gwoLoadoutBanks` is missing from `start_cards.js`, still has its comment marks,
  or its `prefix` does not match the start of your loadout IDs. GWO then writes the unlock
  to its own storage, and it stays behind when the player removes your mod. See
  [`model.gwoLoadoutBanks`](loadouts.md#modelgwoloadoutbanks--where-your-bank-lives-in-start_cardsjs).
- The ID starts with `gwc_start`. The game then writes the unlock to its own storage. See
  [Loadout IDs](loadouts.md#loadout-ids).

## My text stays in English

- See the checks in [Testing your translations](translating.md#testing-your-translations).

---

[Contents](../README.md#contents)

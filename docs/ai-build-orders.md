# Change what your Sub Commanders build — `inventory.addAIMods(...)`

**Who needs this page:** only mods whose cards change what the AI builds.

This changes the build orders of the AI that fights for the player:

- the player's Sub Commanders, which are the allied commanders who join the player's
  army.
- the allied commander that a star can give.

In a co-op war, each player's Sub Commanders get that player's changes. Each co-op AI
player gets its own changes. On a Guardian star, where the enemy mirrors the players'
tech, the enemy AI gets the changes of every player, and so do the host's Sub
Commanders. It does not change other enemies.

**Most cards don't need this.** Use it when your card gives units that the Sub Commanders
would otherwise never build, or changes what a factory can build.

Each change is written with these labels:

- `type`: which set of AI build files to change: `fabber` (what builders build),
  `factory` (what factories build), `platoon` (how units are grouped), or `template`
  (the shape of those groups).
- `op`: the kind of change: `load`, `append`, `prepend`, `replace`, `unset`, `remove`,
  `new`, `silence`, `widen`, or `squad`. `squad` works only on `template`. All the others except
  `load` work only on `fabber`, `factory`, and `platoon`. An op aimed at the wrong `type`
  does nothing and reports nothing, so check the pair.
- `value`: the value to apply. `unset` takes no `value`.
- `toBuild`: which entry in the AI's build list to change (not needed for `load`,
  `silence`, or `widen`).
- `idToMod`: which part of that entry to change, for example `builders` or `priority`.
- `refId` and `refValue`: optional. Make the change only when the entry's value at
  `refId` is exactly `refValue`: the whole value, and for a list, the same names in the
  same order. Your card sees the entry as the player's other cards left it, so if one of
  them has already added a name to that list, your `refValue` no longer matches. Only
  `append`, `prepend`, `replace`, and `unset` use `refId` and `refValue`. `remove` and
  `new` ignore them and change every entry with that `toBuild`. When the entry does not match,
  GWO looks at its build conditions instead (see
  [`matchAll`](#matchall--change-every-build-condition)).
- `matchAll`, `treeOnly`: optional and advanced. See
  [More AI changes](#more-ai-changes).

Each op needs a particular set of these labels:

| `op`                           | needs, besides `type`         |
| ------------------------------ | ----------------------------- |
| `load`, `silence`, `widen`     | `value`                       |
| `append`, `prepend`, `replace` | `toBuild`, `idToMod`, `value` |
| `unset`                        | `toBuild`, `idToMod`          |
| `remove`, `new`, `squad`       | `toBuild`, `value`            |

`unset` is the opposite of `replace`: it removes the `idToMod` part from the entry, so it
has no `value`.

A missing label does not always do nothing:

- Without `toBuild`, an `append`, `prepend`, `replace`, `unset`, `remove`, or `new`
  changes every entry that has no `to_build` name. Some `fabber` entries have none.
- Without `value`, `replace`, `new`, and `squad` write an empty value into the entry,
  which can break it. `append` and `prepend` write nothing; GWO v7.13.0 and earlier
  write one for them too.
- Without `idToMod`, `append`, `prepend`, `replace`, and `unset` change nothing.
- A few mistakes show an error in the Console: `silence` without `value`, `load` without
  `type`, and a change without `op` or with a misspelled one. See
  [Messages you may see](troubleshooting.md#messages-you-may-see).

`append` and `prepend` add to a list, to a string only when `value` is a string, and to
a number only when `value` is a finite number. They leave any other field as it is. GWO
v7.13.0 and earlier combine `value` with any field they reach: for example `5` on the
string `"abc"` gives `"abc5"`, a list `value` on a string field joins the list into it,
and `"x"` or `[1]` on a number field turns it into a string. A `value` of `null` is
written too.

Most mistakes show no error, so check each change against the table.

**Where the names come from.** `toBuild` must match one of the AI's build entries exactly.
Those names are the `to_build` values inside the AI's build files, which you can read in
`{PA_INSTALL_DIRECTORY}/media/pa/ai/`, in `media/pa_ex1/ai/` and
`media/pa_ex1/ai_queller/` for the TITANS and Queller AIs, and in GWO's `pa/ai_penchant/`
for the Penchant AI, which GWO's allied commanders can use. The builder names that you put
in `builders`, such as `BasicBotFactory`, come from the AI's unit maps:
`media/pa_ex1/ai/unit_maps/ai_unit_map.json`, and `ai_unit_map_x1.json` beside it, which
holds the names for TITANS units such as `SupportCommander`. The Queller AI has its own
in `media/pa_ex1/ai_queller/<tier>/unit_maps/`. Don't read
`media/pa/ai/unit_maps/ai_unit_map.json`: TITANS replaces it with the `pa_ex1` copy. A
name that is not in those files changes nothing and reports nothing. The AI files are one
long line; use **Format Document** in Visual Studio Code to read them, and don't save
them.

## Loading a ready-made build file — `load`

The simplest AI change loads a whole AI build file that you write. Some of GWO's cards
teach the AI to use a new unit in this way. `load` uses only `type`, `op`, and
`value`, where `value` is the name of a JSON file that GWO reads from `/pa/ai_tech/`. The
`type` decides which folder inside it: `fabber_builds/`, `factory_builds/`,
`platoon_builds/`, or `platoon_templates/` for `template`.

```js
inventory.addAIMods([
  { type: "factory", op: "load", value: "mym_upgrade_myunit.json" },
]);
```

You write that file yourself. Put it in your own mod at the matching path, for example
`pa/ai_tech/factory_builds/mym_upgrade_myunit.json`, next to your `ui` folder. Copy the
shape from one of the game's build files in `{PA_INSTALL_DIRECTORY}/media/pa/ai/`. Name it
after your card, because a file with the same name as one in GWO or another mod would
replace it. Remember the `.json` at the end of `value`: without it, GWO skips the
file, and nothing reports it.

> **Check that the file really is there before you share the mod.** If a `load` names a
> file that is missing, or a file that is not valid JSON, the AI never gets the builds in
> it. The battle starts without them, and the log says
> `AI file of a load mod not read, skipped:` followed by the file's path. For a file that
> is not valid JSON, the brackets at the end of that line say `HTTP 200`.

## Changing one build entry

This example lets basic bot factories build a unit too, but only in the entry that
advanced bot factories already use:

```js
inventory.addAIMods([
  {
    type: "factory",
    op: "append",
    toBuild: "MyUnit",
    idToMod: "builders",
    value: "BasicBotFactory",
    refId: "builders",
    refValue: ["AdvancedBotFactory"],
  },
]);
```

Replace `MyUnit` with a real `to_build` name from the AI files.

## More AI changes

### The shape of a build entry

You need this before you use `new` or `remove`. Each entry in an AI build file has
`to_build`, `priority`, `builders`, `instance_count`, and `build_conditions`. Platoon
entries have no `builders`, and some fabber entries have no `to_build`. The
`build_conditions` of an entry is a **list of lists**. Each inner list is a group of
tests, and every test in a group must pass. The AI builds the entry if any one group
passes. `remove` needs a `value` that is an exact copy of a whole test.

### `matchAll` — change every build condition

When an `append`, `prepend`, `replace`, or `unset` does not match the entry itself (the
entry lacks `idToMod`, or `refId` does not hold `refValue`), GWO looks at the tests in
the entry's `build_conditions` instead. It changes the tests where `refId` holds
`refValue`. `replace` changes every one of those tests that has `idToMod`, whatever its
value. `append` and `prepend` change the ones they can add to, as described above.
GWO v7.13.0 and earlier change only the tests whose value at `idToMod` is a list, or is
not empty, `null`, `0`, or `false`. `unset` removes `idToMod` from every one of the matching
tests. A `refValue` that is a list never matches a test.
`matchAll: true` selects every test on the entry instead, with the same limits.

### When your card replaces builds — `treeOnly`

A file that you [load](#loading-a-ready-made-build-file--load) joins the AI's build files.
So every other AI change of the same `type` also applies to that file: your card's other
changes, and the changes of every other card that the player holds. Usually that is what
you want, because an upgrade card then improves your new entries too.

But there is a trap. Some cards stop the AI's own builds and supply their own instead.
Such a card sets the `priority` of an entry to `0`, and its `load` file has a replacement
entry with the same `toBuild` name. The first change then sets the replacement to `0`
too. The AI builds nothing, and nothing reports it.

To prevent this, put `treeOnly: true` on each change that must not apply to a loaded file:

```js
inventory.addAIMods([
  // Stop the AI's own bot factory builds...
  {
    type: "fabber",
    op: "replace",
    toBuild: "BasicBotFactory",
    idToMod: "priority",
    value: 0,
    treeOnly: true,
  },
  // ...and supply your own from this file.
  { type: "fabber", op: "load", value: "mym_start_myloadout.json" },
]);
```

`treeOnly` keeps the change away from every loaded file, not only the file that your card
loads. `load` doesn't read it. GWO's Rapid Deployment loadout is a full example:
read `gwaio_start_rapid.js` in GWO's `cards` folder.

`silence`, below, is a second way to stop the AI's own builds, and it reads `treeOnly`
too. If your card uses `silence` and also loads replacement entries, put `treeOnly: true`
on the `silence` change, or it stops the loaded entries as well.

### Stop everything else that a builder builds — `silence`

Some cards change what a builder can build. For example, the factories of the Rapid
Deployment loadout build only fabricators. The AI must then stop ordering everything else
from that builder. One `replace` for each entry makes a long list, and it misses the
entries that other mods add. `silence` does the work with one change:

```js
inventory.addAIMods([
  {
    type: "factory", // fabber or factory
    op: "silence",
    value: {
      builders: ["BasicBotFactory", "AdvancedBotFactory"],
      except: ["BasicBotFabber", "AdvancedBotFabber"],
    },
    treeOnly: true, // optional
  },
]);
```

`silence` sets the `priority` to `0` on every entry whose `builders` are **all** in
`value.builders`. It does not change an entry whose `to_build` name is in `value.except`.
It also leaves alone an entry that has any builder outside `value.builders`, or that has
no `builders`. No `platoon` entry has `builders`, so `silence` on `platoon` changes
nothing.

On `fabber`, some entries have no `to_build` name. They are the AI's orders to move the
commander or a fabricator to another planet, and to help other builders build.
`except` cannot name them, so `silence` stops them too whenever all their builders are
in `value.builders`. For example, `Teleport Commander To Planet` has only `Commander` as
its builder, and so does the Queller AI's `Commander Assist`.
`Move Orbital Fabber To Planet` has only `OrbitalFabber`. `Move Fabber To Planet` and
`Fabber Assist` stop once every fabricator name that they list is in `value.builders`.
List `Commander`, `OrbitalFabber`, or every fabricator only if you also mean to stop those
orders.

`silence` uses only `type`, `op`, `value`, and `treeOnly`. It ignores `toBuild`,
`idToMod`, `refId`, `refValue`, and `matchAll`. `builders` and `except` must both be lists
of names, but `except` can be an empty list. **Always write `except`.** Without it,
`silence` stops every entry whose builders are all in `value.builders`, and reports
nothing. A missing `value` shows an error that starts `applyAiMods: op threw` in the
Console, and the change is skipped.

### Count your changed units as before — `widen`

`widen` needs a GWO release after v7.13.0. Earlier versions show
`Invalid AI mod operation` in the Console and skip it.

The AI counts units by their types, for example `Structure & Basic & SurfaceDefense`
for its basic defence towers, and builds more until the count reaches a limit. If your
card takes a type away from units, those counts stop finding them, and the AI can keep
building. GWO's Nomad Commander takes `Structure` away from the structures it makes
mobile. So it gives them a spare type of its own, `Custom49`, and widens `Structure` by
it. Your card needs a spare type of its own too, one that no other mod's units use;
`Custom45` below stands for it:

```js
inventory.addAIMods([
  {
    type: "fabber", // fabber, factory, or platoon
    op: "widen",
    value: { type: "Structure", also: "Custom45" }, // not Custom49: Nomad uses it
  },
]);
```

Every `Structure` in the build conditions and placement rules of that `type` of file
becomes `(Structure | Custom45)`, so they count both. In `value`, each name must be a
single bare type name, with no spaces or symbols and without `UNITTYPE_` in front, or the
change does nothing and reports nothing. Give your units the second type with an
`addMods` `push` onto `unit_types`, and there the name **does** take the prefix:
`UNITTYPE_Custom45`.

`widen` changes every entry: it uses only `type`, `op`, `value`, and `treeOnly`, and
ignores `toBuild`, `idToMod`, `refId`, `refValue`, and `matchAll`. It runs after every
other AI change, so a `refValue` still finds the expression as the other changes left
it, before `widen` rewrites it. A second copy of the same `widen` counts the same units. GWO's Nomad Commander widens only
`fabber` and `factory`, so that platoons still treat its structures as mobile units.

### `new`, `remove`, and `squad`

These change the AI's build files in ways that need a good understanding of them. Read
[The shape of a build entry](#the-shape-of-a-build-entry) first.

- `new` adds build conditions to an entry, in one of two ways. **Without `idToMod`**,
  `value` is a whole group: a list of tests, which the entry gets as a new group. **With
  `idToMod`** set to a value such as `true`, `value` is one test, which GWO adds to every
  group that the entry already has. Choose the form that matches your `value`: one test
  without `idToMod` damages the entry.
- `remove` takes a test away from every group of the entry. Its `value` is an exact copy
  of one whole test.
- `squad` adds one unit to a platoon template. It works only with `type: "template"`.

GWO's own cards show `new` without `idToMod` in `gwaio_upgrade_icarus.js` and
`nem_start_deepspace.js`, `new` with `idToMod: true` in `nem_start_planetary.js`, and
`remove` in `nem_start_deepspace.js` and `nem_start_planetary.js`, in its
[cards folder](https://github.com/Quitch/GW-AI-Overhaul/tree/master/ui/main/game/galactic_war/cards).
No GWO card uses `squad`.

---

[Contents](../README.md#contents)

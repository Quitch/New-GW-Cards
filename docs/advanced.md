# Advanced features

**Who needs this page:** few mods. These features solve particular problems in `deal` and in
co-op wars. Most cards never need them.

## Setting your own distances — `gwoCard.farForSize`

If none of the three
[distance checks](deal.md#making-the-chance-depend-on-how-far-the-player-has-travelled)
suits your card, set your own limits with `farForSize`. The last value is a list of nine
distances, one for each galaxy size, from smallest to largest. The check is true when the
star is further from the start than the entry for the galaxy size in play. This example
card is at its best in the middle of the map:

```js
deal: function (system, context) {
  var chance = 33;
  if (gwoCard.travelledFar(system, context, GW.balance.numberOfSystems)) {
    chance = 166;
  } else if (
    gwoCard.farForSize(
      system,
      context,
      GW.balance.numberOfSystems,
      [2, 3, 5, 6, 7, 8, 9, 10, 11]
    )
  ) {
    chance = 333;
  }
  return { chance: chance };
},
```

## Randomness in `deal`

Most cards never need this. If your card makes a random choice when the game deals it,
use the fourth value that `deal` receives, `rng` (short for "random number generator"),
instead of `Math.random()`:

```js
deal: function (system, context, inventory, rng) {
  var choices = [gwoUnit.dox, gwoUnit.grenadier];
  return {
    chance: 40,
    params: { unit: rng ? rng.pick(choices) : _.sample(choices) },
  };
},
buff: function (inventory, params) {
  inventory.addUnits(params.unit);
},
```

Whatever you put in `params` stays with the card, and `buff` receives it as its second
value. Choose your own names for what you put in `params`, but not these three, which GWO
reads itself:

- `id`: GWO writes the card's ID there, and a value of yours replaces it, so the game
  looks for a different card file.
- `allowOverflow`: lets the card into a hand that has no free card slot.
- `unique`: GWO treats a card that carries it as one that the player does not hold, so
  it can deal the card again and again while the player has it. Use it only for a card
  that a player may hold more than once, as GWO's Sub Commander and extra card slot cards
  do, and set it with `gwoCard.uniqueValue(rng)`.

GWO gives each card its own `rng`, and that `rng` comes from the war's seed. This is what
makes a war repeatable: the same war dealt again offers the same cards, and every player
in a co-op game sees the same cards. `Math.random()` has no link to the seed. A card that
used it would deal differently every time, and players in the same game would disagree
about what the game offered.

`rng` is **optional**. Some ways of dealing a card don't supply one, and `rng` is then
`undefined`. That is why the example falls back to `_.sample` when `rng` is missing. Do
the same whenever you take a random value.

> **Your `chance` must never be random.** Only `params` may be random. GWO asks every card
> in the deck for its chance several times, and keeps only one of the answers. A chance
> that changed between those questions would make the card's real likelihood depend on how
> many times the dealer asked. You cannot predict or balance that.

## Co-op games — `gwoCard.anyPlayerHasCard` and `gwoCard.getAllConnectedPlayerCards`

The `inventory` that your card receives belongs to the player whose hand is being dealt.
In a co-op war that is not always the player at this computer: the host deals each other
player's hand, and each AI player's hand, on that player's own inventory. Every player
has their own hand, so a card that must react to the whole team has to look wider.
Two helpers do that:

- `gwoCard.anyPlayerHasCard(inventory, "some_card_id")`: true when the player _or_ any
  other co-op player in the game holds that card.
- `gwoCard.getAllConnectedPlayerCards(inventory)`: every card held by the player and the
  other co-op players in the game, as one list. Each entry has an `id`.

"The other co-op players" means the connected ones, and the host's AI players too, in a
war where every player has their own tech. See
[How co-op AI players choose your card](#how-co-op-ai-players-choose-your-card).

```js
deal: function (system, context, inventory) {
  return gwoCard.conditionalDeal(
    gwoCard.anyPlayerHasCard(inventory, "gwaio_enable_tsunami"),
    60
  );
},
```

Outside a co-op game they answer for the one player, so you can use them anywhere. GWO's
own code, outside its cards, uses them for things that the whole war shares, such as
whether Tsunami Tech floods the planets that everyone fights on. No GWO card needs them,
so use `inventory.hasCard` first, and use these two only when your card's effect really
covers the whole team.

## How co-op AI players choose your card

The host of a co-op war can put AI players into the empty slots. In a war where every
player has their own tech, each AI player picks its own cards, and your cards are among
them.

An AI player judges a card by trying it. GWO copies the AI player's inventory, runs your
card's `buff` on the copy, and then every card's `dull`, and looks at what changed: the
units it unlocked, the unit stats it changed, what its Sub Commanders build, and the Sub
Commanders and card slots it added. It reads your card's ID only to see whether it
contains `_start_`, which marks a loadout, so your card is judged on what it does.

**So your `buff` runs even when nobody takes the card.** It must:

- **give the same result every time.** For the same inventory, it must make the same
  changes. If your card makes a random choice, make it in `deal`, as
  [Randomness in `deal`](#randomness-in-deal) shows, and read the result in `buff`.
- **be quick.** The AI player tries every card in its hand while the war waits. If that
  takes too long, or the judgement itself fails, GWO stops it. The AI player then takes
  the first card in the hand that is not a loadout, unjudged. If that card does not fit,
  the AI player takes nothing. An AI player that keeps running out of time stops taking
  cards for the rest of the session.
- **change only the `inventory` that it receives.** The copy is thrown away afterwards.
  Anything else that `buff` changes, such as the war, the page, or saved settings,
  changes for real, although nobody took the card.
- **never stop with an error.** A card whose `buff` fails is judged as a card that does
  nothing.

**A card that changes something other than units** is judged by its chance instead: an AI
player values it more the more often your `deal` offers it. That works only while the card
is not listed in `model.gwoCardsToUnits`. An AI player expects a card listed there to
change the units that it names, so it scores such a card that changes nothing it can see
as worth nothing, and never takes it. List that kind of card in
[`model.gwoCardsWithoutTooltip`](tech-cards.md#modelgwocardswithouttooltip--tech-cards-with-no-unit-tooltip-in-tech_cardsjs)
instead, as this guide already asks.

The chance also counts only for a card that uses up one card slot. A card made with
`gwoCard.upgradeCard` adds a slot back, so it uses up none. If such a card changes no
units, an AI player scores it as worth nothing and never takes it. Write a card like that
as an ordinary card, not with `upgradeCard`. Or give it
[`slot: false`](tech-cards.md#a-shortcut-for-a-card-that-improves-one-unit--gwocardupgradecard),
so that it uses up its slot like any other card. Then it gives players no extra slot
either, so also give it your own `describe`, or its description still promises one.

**A loadout that an AI player cannot use** belongs in
[`model.gwoLoadoutsAiCannotUse`](loadouts.md#modelgwoloadoutsaicannotuse--loadouts-that-a-co-op-ai-player-cannot-use-in-start_cardsjs),
so that an AI player never starts with it.

## Cards for the Replicate stars — `model.gwoReplicateCards` (in `tech_cards.js`)

This needs a GWO release after v7.13.0. Earlier versions have no Replicate stars, and
ignore this list.

When the Replicate AI mod is enabled, a war larger than Small has optional Replicate
stars. They are held at boss strength, and the reward for beating one is a choice of cards
from a set of its own, which GWO calls the Replicate pool. GWO puts eight cards in the
pool, and no other star offers them. You can add your own cards to the pool in
`tech_cards.js`, beside `model.gwoCards`:

```js
if (!model.gwoReplicateCards) {
  model.gwoReplicateCards = [];
}
model.gwoReplicateCards.push("mym_replicate_bots");
```

A card in the pool is a tech card like any other. It still needs an entry in
[`model.gwoCardsToUnits`](tech-cards.md#modelgwocardstounits--tech-card-tooltips-in-tech_cardsjs),
or a place in
[`model.gwoCardsWithoutTooltip`](tech-cards.md#modelgwocardswithouttooltip--tech-cards-with-no-unit-tooltip-in-tech_cardsjs)
if it changes no units. That entry also decides which races are offered the card, as it
does at any other star.

**The chance.** The game picks the offer from the pool by chance, as it does from the
deck, so your card's `deal` works as it always does. Each of GWO's own pool cards has the
same chance whenever it can be offered, and GWO publishes that chance as `CHANCE` in its
file `replicate_pool.js`. Use it to give your card the same chance as one of GWO's, or a
part of it. This is one of the few times that you add to a card's `define([` block. Add
GWO's address as the last line of the list, and the name `replicatePool` as the last name
on the `function (...)` line. The names must be in the same order as the addresses:

```js
define([
  "shared/gw_common",
  "coui://ui/mods/com.pa.quitch.gwaioverhaul/shared/cards.js",
  "coui://ui/mods/com.pa.quitch.gwaioverhaul/shared/units.js",
  "coui://ui/mods/com.pa.quitch.gwaioverhaul/shared/unit_groups.js",
  "coui://ui/mods/com.pa.quitch.gwaioverhaul/shared/replicate_pool.js",
], function (GW, gwoCard, gwoUnit, gwoGroup, replicatePool) {
```

Then, in the card:

```js
deal: function () {
  return { chance: replicatePool.CHANCE };
},
```

`replicatePool.CHANCE / 2` gives your card half the chance of one of GWO's. If GWO changes
its chance in a later version, your card follows it. Each card that you add makes GWO's
own cards a little less likely to be offered.

With GWO v7.13.0 or earlier, `replicate_pool.js` does not exist, so a card that loads it
does not load either. If you also list the card in `model.gwoCards`, the debugger shows
`GWO card failed to load:` and the card's ID.

**Testing.** The test panel finds only the cards in `model.gwoCards` and the war's deck,
so it does not find a card that is only in `model.gwoReplicateCards`. To test what the card
does, add its ID to `model.gwoCards` as well while you test, and take it out again before
you release. To see the card offered, start a new war larger than Small with the Replicate
AI mod enabled, and win a Replicate star. GWO places Replicate stars only when it creates a
war, so a war that you started before you enabled the mod or updated GWO has none. If a
Replicate star never offers your card, see
[A Replicate star never offers my card](troubleshooting.md#a-replicate-star-never-offers-my-card).

**What else to know:**

- The game offers the card only at a Replicate star, and the player cannot reroll that
  offer.
- The card is in no deck, so no other star offers it, and the Techs picker does not list
  it. To offer it at the other stars too, also add it to `model.gwoCards`. It then has the
  same chance at every star, because the same `deal` answers for all of them.
- One of GWO's pool cards, Replicated Card, copies a card that the player holds, and it
  can copy yours. It can copy a card whose `buff` multiplies a stat by a number other than
  1, adds a number other than 0 to a stat, adds a Sub Commander, or adds more than one card
  slot. The copy applies those parts again, with every card slot that the card adds, and
  nothing else: it does not copy units that the card unlocks, or changes to what Sub
  Commanders build. A hidden card (one whose `visible` is not true) that adds more than
  one card slot is never copied.
- In a co-op war where every player has their own tech, each player and each AI player is
  offered their own choice at a Replicate star, and your card can be in it.

## `keep`, `discard`, and `releaseContext` — rare parts

**You almost certainly don't want these.** They are left over from the way that PA's own
cards worked. No GWO card uses `keep` or `discard`, and under GWO they don't do what their
names say. This guide describes them only so that you recognise them in a card that you
copy from PA.

In PA, `keep` ran when the player kept a card, and `discard` ran when the player threw a
card away, which let a card change its own future chance. GWO replaces PA's dealing
completely, and as a result:

- **Nothing ever calls `discard`.** A card that depends on it does nothing, and reports
  nothing.
- **`keep` does not run when GWO deals a hand.** It runs only when a card is dealt on its
  own: from the `X` test panel, as the factory card that a co-op AI player gets when it
  has no basic land factory, and for the loadout when a war or a co-op player's start is
  created. Then it runs whether the player keeps the card or not, and it receives the
  result of your `deal`, which is the `{ chance: … }` that you returned, not PA's
  `params`.

So if you copy a PA card that uses either part, delete that part, and move its logic into
`deal`, where you can read the `inventory` and the `system` directly. A test from the `X`
panel runs `keep`, so it does not show you that a real hand never does.

`releaseContext` follows the same rule as `keep`. If your card writes its own
`getContext` and must clean something up afterwards, GWO calls `releaseContext(context)`
after it has dealt the card on its own, as above, and never when it deals a hand. A tech
card cannot rely on it:

```js
releaseContext: function (context) {
  // let go of anything getContext set up
},
```

---

[Contents](../README.md#contents)

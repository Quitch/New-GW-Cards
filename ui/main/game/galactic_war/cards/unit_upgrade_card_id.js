// AN EXAMPLE CARD THAT IMPROVES ONE UNIT
//
// The guide explains every part of a card in plain English, with worked
// examples.  It starts at README.md, and docs/first-card.md covers this card.
// Keep it open beside this file.  Read docs/reading-card-files.md first if
// you have never edited a file like this before.
//
// 1. Rename this file.  The file name without ".js" is the ID of the card, for
//    example "mym_upgrade_dox.js" has the ID "mym_upgrade_dox".
//    Start it with a prefix of your own, then "_upgrade_", then the unit.
//    Never start it with "gwc_", "gwaio_", "nem_", or "tgw_", and never put
//    "_start_" anywhere in it (GWO would treat the card as a loadout).  If a
//    card has the same name as one of the game's or GWO's, the game silently
//    ignores one of the two files, and which one depends on which mod loads
//    last.  GWO offers a card
//    with "_upgrade_" in its ID to MLA players only, unless its
//    model.gwoCardsToUnits entry in tech_cards.js names Legion, Bugs, Exiles,
//    or add-on units, or lists the races to offer it to, for example
//    races: ["mla", "legion"].  Leave "_upgrade_" out only when players of
//    other races should get the card too, and the card changes only values
//    such as health or damage.
// 2. Change the parts marked in CAPITALS below.
// 3. Add the ID to tech_cards.js, in model.gwoCards and in
//    model.gwoCardsToUnits.  The game never deals a card that is not in
//    model.gwoCards, in a deck's cards list in decks.js, or in
//    model.gwoReplicateCards.
//
// Do not change the define([ ... ]) block or the "function (...) {" line below
// it.  They load the tools that the card uses.
define([
  "coui://ui/mods/com.pa.quitch.gwaioverhaul/shared/cards.js",
  "coui://ui/mods/com.pa.quitch.gwaioverhaul/shared/units.js",
], function (gwoCard, gwoUnit) {
  // This is the shortest kind of card to write.  It improves ONE unit that the
  // player already has, and the game offers it only after the player has that
  // unit.  gwoCard.upgradeCard writes the rest of the card for you.  The card is
  // visible on the board, it gives the player room for one more card, and it
  // works out how often to offer itself.
  //
  // It cannot forbid units, which means stop the player from having a unit even
  // when another card gives it.  If your card must forbid units, use
  // tech_card_id.js instead.
  return gwoCard.upgradeCard({
    // ADD A CARD NAME
    // Keep the "!LOC:" at the start.  It lets the text be translated.
    name: "!LOC:CARD NAME HERE",
    // ADD A CARD DESCRIPTION
    // The helper adds a line that tells the player about the extra card slot.
    description: "!LOC:YOUR DESCRIPTION HERE.",
    // SET A PATH TO YOUR CHOSEN ICON
    // Replace PNG_FILE_NAME with the name of a picture from the PA install
    // folder, media/ui/main/game/galactic_war/gw_play/img/tech, for example
    // gwc_bot_combat.  The path can also point to a picture inside your own
    // mod, for example "coui://ui/mods/com.pa.YOURNAME.MODNAME/img/my_icon.png"
    icon: "coui://ui/main/game/galactic_war/gw_play/img/tech/PNG_FILE_NAME.png",
    // CHOOSE WHAT VOICE LINE TO USE ON DISCOVERY
    // Replace CHOSEN_LINE_HERE with one of the lines listed in tech_card_id.js,
    // for example board_tech_available_armor.
    audio: "/VO/Computer/gw/CHOSEN_LINE_HERE",
    // SET THE UNIT THIS CARD IMPROVES
    // The game never offers the card until the player has this unit.
    requires: gwoUnit.dox,
    buff: function (inventory) {
      // MODIFY THE UNIT
      // An example.  The first inventory.addMods(...); gives the Dox 50% more
      // health, and the second gives its weapon 20 more range.  Change them to
      // what your card does.  To remove one, delete the whole
      // inventory.addMods(...); statement - all three lines - because
      // inventory.addMods(); with nothing inside breaks the battle, and the
      // checker does not warn you.
      //
      // If a value that you write is the NAME OF ANOTHER FILE - a weapon, a build
      // arm, or something that spawns on death - it needs a second entry with
      // op: "tag" and no value.  Without that entry the player's other cards
      // do not apply to what you added, and nothing warns you.  "Whenever your
      // value is a file name, tag it" in docs/changing-units.md explains it.
      inventory.addMods(
        gwoCard.mods(gwoUnit.dox, "multiply", { max_health: 1.5 })
      );
      inventory.addMods(
        gwoCard.mods(gwoUnit.doxWeapon, "add", { max_range: 20 })
      );
    },
    // You can add more parts here.  The "gwoCard.upgradeCard" section of
    // docs/tech-cards.md explains each one.  The three most useful are `unless` (do not
    // offer this card to a player who already holds some other card), `chance`
    // (how often the game offers the card), and `slot: false` (do not give the
    // player an extra card slot).  With `slot: false`, also give your own
    // `describe`, or the description still says that the card adds a slot.
  });
});

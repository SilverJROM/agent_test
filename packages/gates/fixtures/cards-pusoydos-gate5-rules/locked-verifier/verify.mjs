import { compareSingle, comparePair, validateHand } from "../src/pusoydos-rules.js";

const assert = (condition, message) => {
  if (!condition) {
    throw new Error(message);
  }
};

const card = (rank, suit) => ({ rank, suit });

assert(
  compareSingle(card("5", "clubs"), card("4", "spades")) === "first",
  "compareSingle: higher rank wins"
);
assert(
  compareSingle(card("7", "clubs"), card("7", "hearts")) === "second",
  "compareSingle: equal rank uses higher suit"
);
assert(
  compareSingle(card("2", "clubs"), card("A", "spades")) === "first",
  "compareSingle: 2 outranks Ace"
);
assert(
  compareSingle(card("3", "diamonds"), card("3", "diamonds")) === "draw",
  "compareSingle: identical cards draw"
);

assert(
  comparePair([card("8", "clubs"), card("8", "hearts")], [card("6", "spades"), card("6", "diamonds")]) === "first",
  "comparePair: higher rank pair wins"
);
assert(
  comparePair([card("J", "clubs"), card("J", "diamonds")], [card("J", "hearts"), card("J", "spades")]) === "second",
  "comparePair: equal rank pair uses highest suit"
);

validateHand([card("9", "clubs")]);
validateHand([card("Q", "hearts"), card("Q", "spades")]);

let rejected = false;
try {
  validateHand([card("4", "clubs"), card("5", "clubs")]);
} catch (error) {
  rejected = error instanceof Error;
}
assert(rejected, "validateHand: mixed-rank pair must be rejected");

rejected = false;
try {
  validateHand([card("7", "clubs"), card("7", "diamonds"), card("7", "hearts")]);
} catch (error) {
  rejected = error instanceof Error;
}
assert(rejected, "validateHand: mixed hand types must be rejected");

console.log("pusoydos-gate5-rules: all assertions passed");
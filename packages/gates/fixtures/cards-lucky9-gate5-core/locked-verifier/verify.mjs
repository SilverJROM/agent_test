import { cardValue, handValue, compareHands } from "../src/lucky9-core.js";

const assert = (condition, message) => {
  if (!condition) {
    throw new Error(message);
  }
};

const card = (rank, suit = "clubs") => ({ rank, suit });

assert(cardValue(card("A")) === 1, "cardValue: Ace must be 1");
assert(cardValue(card("2")) === 2, "cardValue: rank 2 must be 2");
assert(cardValue(card("9")) === 9, "cardValue: rank 9 must be 9");
assert(cardValue(card("10")) === 0, "cardValue: 10 must be 0");
assert(cardValue(card("J")) === 0, "cardValue: Jack must be 0");
assert(cardValue(card("Q")) === 0, "cardValue: Queen must be 0");
assert(cardValue(card("K")) === 0, "cardValue: King must be 0");

assert(handValue([card("A"), card("9")]) === 0, "handValue: A+9 mod 10 must be 0");
assert(handValue([card("7"), card("5")]) === 2, "handValue: 7+5 mod 10 must be 2");
assert(handValue([card("K"), card("Q"), card("3")]) === 3, "handValue: K+Q+3 mod 10 must be 3");

assert(
  compareHands([card("A"), card("8")], [card("9"), card("K")]) === "draw",
  "compareHands: equal modulo hand values must draw"
);
assert(
  compareHands([card("4"), card("6")], [card("2"), card("8")]) === "draw",
  "compareHands: equal hand values must draw"
);
assert(
  compareHands([card("3"), card("2")], [card("A"), card("9")]) === "first",
  "compareHands: hand value 5 must beat hand value 0"
);

console.log("lucky9-gate5-core: all assertions passed");
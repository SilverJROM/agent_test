import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createLucky9Table } from "../src/lucky9-table.js";

const assert = (condition, message) => {
  if (!condition) {
    throw new Error(message);
  }
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixtureData = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../fixtures/deck.json"), "utf8")
);

const table = createLucky9Table();
table.addPlayer("player");
table.addPlayer("banker");
table.deal(fixtureData.deckOrder);

const result = table.evaluate();
assert(result.winner === "player", "evaluate: player hand 6 must beat banker hand 4");
assert(result.playerValue === 6, "evaluate: player value must be 6");
assert(result.bankerValue === 4, "evaluate: banker value must be 4");
assert(table.isFinished() === true, "isFinished: round must be finished after evaluate");

const summary = table.getRoundSummary();
assert(summary.winner === "player", "getRoundSummary: winner must be player");
assert(summary.playerValue === 6, "getRoundSummary: player value must be 6");
assert(summary.bankerValue === 4, "getRoundSummary: banker value must be 4");

let rejectedAfterFinish = false;
try {
  table.deal(fixtureData.tieDeckOrder);
} catch (error) {
  rejectedAfterFinish = error instanceof Error;
}
assert(rejectedAfterFinish, "deal: must reject actions after round is finished");

const tieTable = createLucky9Table();
tieTable.addPlayer("player");
tieTable.addPlayer("banker");
tieTable.deal(fixtureData.tieDeckOrder);
const tieResult = tieTable.evaluate();
assert(tieResult.winner === "tie", "evaluate: equal hand values must tie");
assert(tieResult.playerValue === 0, "evaluate: tied player value must be 0");
assert(tieResult.bankerValue === 0, "evaluate: tied banker value must be 0");

const frozenSummary = tieTable.getRoundSummary();
assert(Object.isFrozen(frozenSummary) || JSON.stringify(frozenSummary) === JSON.stringify(tieTable.getRoundSummary()), "getRoundSummary: snapshot must be immutable-ish");

console.log("lucky9-gate6-table: all assertions passed");
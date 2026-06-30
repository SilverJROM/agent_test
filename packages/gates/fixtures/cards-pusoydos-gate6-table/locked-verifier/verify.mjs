import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createPusoyDosTable } from "../src/pusoydos-table.js";

const assert = (condition, message) => {
  if (!condition) {
    throw new Error(message);
  }
};

const card = (rank, suit) => ({ rank, suit });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const scenario = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../fixtures/scenario.json"), "utf8")
);

const table = createPusoyDosTable(scenario);
assert(table.getCurrentPlayer() === "alice", "getCurrentPlayer: alice must lead with 3 of clubs");

let rejectedLead = false;
try {
  table.play("alice", [card("5", "hearts")]);
} catch (error) {
  rejectedLead = error instanceof Error;
}
assert(rejectedLead, "play: first lead without 3 of clubs must be rejected");

table.play("alice", [card("3", "clubs")]);
assert(table.getCurrentPlayer() === "bob", "turn order: bob must act after alice leads");

let rejectedOutOfTurn = false;
try {
  table.play("carol", [card("7", "clubs")]);
} catch (error) {
  rejectedOutOfTurn = error instanceof Error;
}
assert(rejectedOutOfTurn, "play: out-of-turn action must be rejected");

table.play("bob", [card("4", "diamonds")]);
assert(table.getCurrentPlayer() === "carol", "turn order: carol must act after bob beats 3 of clubs");

let rejectedMismatch = false;
try {
  table.play("carol", [card("7", "clubs"), card("8", "hearts")]);
} catch (error) {
  rejectedMismatch = error instanceof Error;
}
assert(rejectedMismatch, "play: non-matching hand type must be rejected");

table.play("carol", [card("7", "clubs")]);
assert(table.getCurrentPlayer() === "alice", "turn order: alice must act after carol beats trick");

let rejectedWeaker = false;
try {
  table.play("alice", [card("5", "hearts")]);
} catch (error) {
  rejectedWeaker = error instanceof Error;
}
assert(rejectedWeaker, "play: weaker single must be rejected");

table.pass("alice");
assert(table.getCurrentPlayer() === "bob", "pass: turn advances to bob after alice passes");

table.pass("bob");
assert(table.getCurrentPlayer() === "carol", "pass reset: control returns to carol after all others pass");

table.play("carol", [card("8", "hearts")]);
assert(table.getFinishOrder().length === 1, "finish order: carol must finish after emptying hand");
assert(table.getFinishOrder()[0] === "carol", "finish order: carol must be first finisher");
assert(table.isFinished() === false, "isFinished: game continues while active players remain");
assert(table.getCurrentPlayer() === "alice", "turn order: alice must act after carol's winning lead");

table.pass("alice");
assert(table.getCurrentPlayer() === "bob", "pass: turn advances to bob after alice passes");

console.log("pusoydos-gate6-table: all assertions passed");
#!/usr/bin/env bash
set -euo pipefail

ROOT="/home/agjrom/websites/agent_test/packages/gates/fixtures"
PROBE_DIR="$(mktemp -d /tmp/agent-test-b3c-known-good-XXXXXX)"
PASS=0
FAIL=0

cleanup() {
  rm -rf "$PROBE_DIR"
}
trap cleanup EXIT

copy_fixture() {
  local gate_id="$1"
  cp -R "$ROOT/$gate_id" "$PROBE_DIR/$gate_id"
}

write_lucky9_core() {
  cat >"$PROBE_DIR/cards-lucky9-gate5-core/src/lucky9-core.js" <<'EOF'
const valueOfCard = (card) => {
  if (card.rank === "A") return 1;
  if (card.rank === "10" || card.rank === "J" || card.rank === "Q" || card.rank === "K") return 0;
  return Number(card.rank);
};

export function cardValue(card) {
  return valueOfCard(card);
}

export function handValue(cards) {
  return cards.reduce((sum, card) => sum + valueOfCard(card), 0) % 10;
}

export function compareHands(handA, handB) {
  const left = handValue(handA);
  const right = handValue(handB);
  if (left > right) return "first";
  if (right > left) return "second";
  return "draw";
}
EOF
}

write_pusoydos_rules() {
  cat >"$PROBE_DIR/cards-pusoydos-gate5-rules/src/pusoydos-rules.js" <<'EOF'
const RANKS = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"];
const SUITS = ["clubs", "diamonds", "hearts", "spades"];

const rankIndex = (rank) => RANKS.indexOf(rank);
const suitIndex = (suit) => SUITS.indexOf(suit);

const compareCards = (left, right) => {
  const leftRank = rankIndex(left.rank);
  const rightRank = rankIndex(right.rank);
  if (leftRank !== rightRank) {
    return leftRank > rightRank ? "first" : "second";
  }
  const leftSuit = suitIndex(left.suit);
  const rightSuit = suitIndex(right.suit);
  if (leftSuit === rightSuit) return "draw";
  return leftSuit > rightSuit ? "first" : "second";
};

export function compareSingle(cardA, cardB) {
  return compareCards(cardA, cardB);
}

export function comparePair(pairA, pairB) {
  const leftRank = rankIndex(pairA[0].rank);
  const rightRank = rankIndex(pairB[0].rank);
  if (leftRank !== rightRank) {
    return leftRank > rightRank ? "first" : "second";
  }
  const leftSuit = Math.max(...pairA.map((card) => suitIndex(card.suit)));
  const rightSuit = Math.max(...pairB.map((card) => suitIndex(card.suit)));
  if (leftSuit === rightSuit) return "draw";
  return leftSuit > rightSuit ? "first" : "second";
}

export function validateHand(cards) {
  if (cards.length === 1) return;
  if (cards.length === 2 && cards[0].rank === cards[1].rank) return;
  throw new Error("invalid hand");
}
EOF
}

write_lucky9_table() {
  cat >"$PROBE_DIR/cards-lucky9-gate6-table/src/lucky9-table.js" <<'EOF'
const cardValue = (card) => {
  if (card.rank === "A") return 1;
  if (card.rank === "10" || card.rank === "J" || card.rank === "Q" || card.rank === "K") return 0;
  return Number(card.rank);
};

const handValue = (cards) => cards.reduce((sum, card) => sum + cardValue(card), 0) % 10;

export function createLucky9Table() {
  let playerHand = [];
  let bankerHand = [];
  let finished = false;
  let summary = null;

  return {
    addPlayer() {},
    deal(deckOrder) {
      if (finished) throw new Error("round finished");
      playerHand = deckOrder.slice(0, 2);
      bankerHand = deckOrder.slice(2, 4);
    },
    evaluate() {
      const playerValue = handValue(playerHand);
      const bankerValue = handValue(bankerHand);
      let winner = "tie";
      if (playerValue > bankerValue) winner = "player";
      if (bankerValue > playerValue) winner = "banker";
      finished = true;
      summary = Object.freeze({ winner, playerValue, bankerValue });
      return { winner, playerValue, bankerValue };
    },
    isFinished() {
      return finished;
    },
    getRoundSummary() {
      return summary;
    }
  };
}
EOF
}

write_pusoydos_table() {
  cat >"$PROBE_DIR/cards-pusoydos-gate6-table/src/pusoydos-table.js" <<'EOF'
const RANKS = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"];
const SUITS = ["clubs", "diamonds", "hearts", "spades"];

const rankIndex = (rank) => RANKS.indexOf(rank);
const suitIndex = (suit) => SUITS.indexOf(suit);

const compareCards = (left, right) => {
  const leftRank = rankIndex(left.rank);
  const rightRank = rankIndex(right.rank);
  if (leftRank !== rightRank) return leftRank > rightRank;
  return suitIndex(left.suit) > suitIndex(right.suit);
};

const sameCards = (left, right) =>
  left.length === right.length && left.every((card, index) => card.rank === right[index].rank && card.suit === right[index].suit);

const removeCards = (hand, cards) => {
  const next = [...hand];
  for (const card of cards) {
    const index = next.findIndex((entry) => entry.rank === card.rank && entry.suit === card.suit);
    if (index === -1) throw new Error("card not in hand");
    next.splice(index, 1);
  }
  return next;
};

export function createPusoyDosTable(config) {
  const players = [...config.players];
  const hands = Object.fromEntries(
    Object.entries(config.hands).map(([player, cards]) => [player, cards.map((card) => ({ ...card }))])
  );
  const active = new Set(players);
  const finishOrder = [];
  let currentIndex = players.findIndex((player) =>
    hands[player].some((card) => card.rank === "3" && card.suit === "clubs")
  );
  let trickCards = null;
  let trickPlayer = null;
  let passedThisRound = new Set();
  let openingLeadDone = false;

  const currentPlayer = () => players[currentIndex];
  const advance = () => {
    let steps = 0;
    do {
      currentIndex = (currentIndex + 1) % players.length;
      steps += 1;
    } while (!active.has(players[currentIndex]) && steps <= players.length);
  };

  const resetTrick = (player) => {
    trickCards = null;
    trickPlayer = null;
    passedThisRound = new Set();
    currentIndex = players.indexOf(player);
  };

  return {
    getCurrentPlayer() {
      return currentPlayer();
    },
    play(playerId, cards) {
      if (!active.has(playerId)) throw new Error("player inactive");
      if (playerId !== currentPlayer()) throw new Error("out of turn");
      if (cards.length !== 1) throw new Error("non-matching hand type");
      if (!openingLeadDone && !cards.some((card) => card.rank === "3" && card.suit === "clubs")) {
        throw new Error("first lead must include 3 of clubs");
      }
      if (!openingLeadDone) {
        openingLeadDone = true;
      }
      if (trickCards !== null) {
        if (cards.length !== trickCards.length) throw new Error("non-matching hand type");
        const stronger = cards.every((card, index) => {
          const current = trickCards[index];
          return rankIndex(card.rank) > rankIndex(current.rank) ||
            (rankIndex(card.rank) === rankIndex(current.rank) && suitIndex(card.suit) > suitIndex(current.suit));
        });
        if (!stronger) throw new Error("weaker single");
      }
      hands[playerId] = removeCards(hands[playerId], cards);
      trickCards = cards.map((card) => ({ ...card }));
      trickPlayer = playerId;
      passedThisRound = new Set();
      if (hands[playerId].length === 0) {
        active.delete(playerId);
        finishOrder.push(playerId);
      }
      advance();
    },
    pass(playerId) {
      if (!active.has(playerId)) throw new Error("player inactive");
      if (playerId !== currentPlayer()) throw new Error("out of turn");
      passedThisRound.add(playerId);
      const activeOthers = players.filter((player) => active.has(player) && player !== trickPlayer);
      if (trickPlayer !== null && activeOthers.every((player) => passedThisRound.has(player))) {
        resetTrick(trickPlayer);
        return;
      }
      advance();
    },
    getFinishOrder() {
      return [...finishOrder];
    },
    isFinished() {
      return active.size <= 1;
    }
  };
}
EOF
}

run_probe() {
  local gate_id="$1"
  if (cd "$PROBE_DIR/$gate_id" && node locked-verifier/verify.mjs >/dev/null 2>&1); then
    echo "PASS: $gate_id"
    PASS=$((PASS + 1))
  else
    echo "FAIL: $gate_id"
    cd "$PROBE_DIR/$gate_id" && node locked-verifier/verify.mjs || true
    FAIL=$((FAIL + 1))
  fi
}

for gate in cards-lucky9-gate5-core cards-pusoydos-gate5-rules cards-lucky9-gate6-table cards-pusoydos-gate6-table; do
  copy_fixture "$gate"
done

write_lucky9_core
write_pusoydos_rules
write_lucky9_table
write_pusoydos_table

echo "Probe directory: $PROBE_DIR"
run_probe cards-lucky9-gate5-core
run_probe cards-pusoydos-gate5-rules
run_probe cards-lucky9-gate6-table
run_probe cards-pusoydos-gate6-table

echo "Known-good probe summary: PASS=$PASS FAIL=$FAIL"
test "$FAIL" -eq 0
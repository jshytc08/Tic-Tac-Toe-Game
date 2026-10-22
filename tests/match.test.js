import test from "node:test";
import assert from "node:assert/strict";
import { initialState, restore } from "../src/storage.js";
import { freshRound, move } from "../src/game.js";
import { matchResult, validRoundLimit } from "../src/match.js";

const wonRound = () =>
  [0, 3, 1, 4, 2].reduce((round, index) => move(round, index), freshRound());
test("round limits require integers from 1 to 99", () => {
  for (const value of [1, 5, 99]) assert.equal(validRoundLimit(value), true);
  for (const value of [0, 100, 1.5, NaN, Infinity, "5", null])
    assert.equal(validRoundLimit(value), false);
});
test("a lead is final only after a round and when remaining wins cannot catch it", () => {
  const state = initialState();
  state.roundNumber = 3;
  state.scores.X = 3;
  assert.equal(matchResult(state), null);
  state.round = wonRound();
  assert.deepEqual(matchResult(state), {
    winner: "X",
    played: 3,
    remaining: 2,
  });
  state.scores.X = 2;
  assert.equal(matchResult(state), null);
  state.scores = { X: 0, O: 3, draw: 0 };
  assert.equal(matchResult(state).winner, "O");
});
test("the selected final round resolves equal scores as a match draw", () => {
  const state = initialState();
  state.round = wonRound();
  state.roundNumber = 5;
  state.scores = { X: 1, O: 1, draw: 3 };
  assert.equal(matchResult(state).winner, "draw");
  state.scores.O = 2;
  state.scores.draw = 2;
  assert.equal(matchResult(state).winner, "O");
});
test("custom limits and finished matches survive reload; legacy saves get a finite limit", () => {
  const state = initialState();
  state.roundLimit = 1;
  state.round = wonRound();
  state.scores.X = 1;
  const restored = restore(JSON.stringify(state));
  assert.equal(restored.roundLimit, 1);
  assert.equal(matchResult(restored).winner, "X");
  delete state.roundLimit;
  state.roundNumber = 6;
  state.scores = { X: 3, O: 2, draw: 1 };
  const migrated = restore(JSON.stringify(state));
  assert.equal(migrated.roundLimit, 6);
  assert.deepEqual(restore(JSON.stringify(migrated)), migrated);
  for (const limit of [0, 100, 2.5, "3"]) {
    state.roundLimit = limit;
    assert.deepEqual(restore(JSON.stringify(state)), initialState());
  }
  state.roundLimit = 6;
  state.scores.X = 0;
  assert.deepEqual(restore(JSON.stringify(state)), initialState());
});

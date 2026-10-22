import test from "node:test";
import assert from "node:assert/strict";
import {
  freshRound,
  move,
  undo,
  result,
  chooseMove,
  LINES,
} from "../src/game.js";
import { initialState, restore } from "../src/storage.js";

const play = (moves) =>
  moves.reduce((round, index) => move(round, index), freshRound());
test("all eight winning lines are detected for either player", () => {
  for (const line of LINES)
    for (const mark of ["X", "O"]) {
      const board = Array(9).fill(null);
      line.forEach((index) => (board[index] = mark));
      assert.deepEqual(result(board), { winner: mark, line });
    }
});
test("moves preserve previous state and reject illegal or terminal moves", () => {
  const empty = freshRound();
  const first = move(empty, 0);
  assert.equal(empty.board[0], null);
  assert.equal(first.turn, "O");
  for (const index of [0, -1, 9, null, 1.5, "2"])
    assert.equal(move(first, index), first);
  const won = play([0, 3, 1, 4, 2]);
  assert.equal(move(won, 8), won);
});
test("draw ends a full board and undo restores the correct player", () => {
  const round = play([0, 1, 2, 4, 3, 5, 7, 6, 8]);
  assert.equal(result(round.board).winner, "draw");
  const previous = undo(round);
  assert.equal(previous.turn, "X");
  assert.equal(result(previous.board), null);
});
test("undo winning moves and paired computer turns", () => {
  const won = play([0, 3, 1, 4, 2]);
  assert.equal(undo(won).turn, "X");
  assert.equal(result(undo(won).board), null);
  assert.deepEqual(undo(play([0, 4]), true), freshRound());
  assert.deepEqual(undo(play([0]), true), freshRound());
  assert.deepEqual(undo(won, true).history, [0, 3, 1, 4]);
  assert.deepEqual(undo(play([0, 3, 1, 4, 8, 5]), true).history, [0, 3, 1, 4]);
});
test("easy chooses legal squares, medium supports both branches, hard wins and blocks", () => {
  assert.equal(
    chooseMove(play([0]).board, "easy", () => 0),
    1,
  );
  assert.equal(
    chooseMove(play([0]).board, "medium", () => 0),
    1,
  );
  assert.equal(chooseMove(play([0, 3, 1]).board, "hard"), 2);
  assert.equal(chooseMove(play([0, 3, 1, 4, 8]).board, "hard"), 5);
  assert.equal(
    chooseMove(play([0, 3, 1, 4, 8]).board, "medium", () => 0.9),
    5,
  );
  assert.equal(chooseMove(play([0, 3, 1, 4, 2]).board), null);
});
test("hard computer cannot lose against any human continuation", () => {
  let endings = 0;
  function explore(round) {
    const end = result(round.board);
    if (end) {
      assert.notEqual(end.winner, "X");
      endings++;
      return;
    }
    if (round.turn === "O") explore(move(round, chooseMove(round.board)));
    else
      round.board.forEach((mark, index) => {
        if (!mark) explore(move(round, index));
      });
  }
  explore(freshRound());
  explore(freshRound("O"));
  assert.ok(endings > 0);
});
test("storage restores history rather than trusting persisted board or turn", () => {
  const state = initialState();
  state.round = play([0, 4, 1]);
  const data = JSON.parse(JSON.stringify(state));
  data.round.board = [];
  data.round.turn = "X";
  assert.deepEqual(restore(JSON.stringify(data)), state);
});
test("malformed, unsafe, or impossible saved games reset safely", () => {
  for (const value of ["bad", "null", "{}"])
    assert.deepEqual(restore(value), initialState());
  for (const history of [[0, 0], [9], [0, 3, 1, 4, 2, 8]]) {
    const state = initialState();
    state.round.history = history;
    assert.deepEqual(restore(JSON.stringify(state)), initialState());
  }
  const state = initialState();
  state.scores.X = -1;
  assert.deepEqual(restore(JSON.stringify(state)), initialState());
});
test("O-first rounds preserve their starter through moves and undo", () => {
  const opening = freshRound("O");
  const first = move(opening, 0);
  assert.equal(first.board[0], "O");
  assert.equal(first.turn, "X");
  assert.deepEqual(undo(first), opening);
  assert.equal(undo(first, true), first);
  const humanMove = move(first, 4);
  assert.deepEqual(undo(humanMove, true), first);
  const reply = move(humanMove, 1);
  assert.deepEqual(undo(reply, true), first);
  const won = [0, 3, 1, 4, 2].reduce(
    (round, index) => move(round, index),
    opening,
  );
  assert.equal(result(won.board).winner, "O");
  const previous = undo(won, true);
  assert.deepEqual(previous.history, [0, 3, 1]);
  assert.equal(previous.turn, "X");
  assert.equal(previous.starter, "O");
});
test("storage restores O-first rounds and migrates legacy saves without changing played marks", () => {
  const state = initialState();
  state.roundNumber = 2;
  state.scores.draw = 1;
  state.round = move(freshRound("O"), 4);
  assert.deepEqual(restore(JSON.stringify(state)), state);
  delete state.round.starter;
  const legacyPlayed = restore(JSON.stringify(state));
  assert.equal(legacyPlayed.round.board[4], "X");
  assert.equal(legacyPlayed.round.starter, "X");
  state.round.history = [];
  assert.equal(restore(JSON.stringify(state)).round.turn, "O");
  state.round.starter = "bad";
  assert.deepEqual(restore(JSON.stringify(state)), initialState());
});

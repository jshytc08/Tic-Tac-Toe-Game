import { freshRound, move, undo, result, chooseMove, other } from "./game.js";
import { initialState, restore, STORAGE_KEY } from "./storage.js";
import { matchResult, validRoundLimit } from "./match.js";

const $ = (id) => document.getElementById(id);
let state = initialState(),
  timer;
try {
  state = restore(localStorage.getItem(STORAGE_KEY));
} catch {
  $("storage-note").hidden = false;
}
const cells = Array.from({ length: 9 }, (_, index) => {
  const button = document.createElement("button");
  button.className = "cell";
  button.type = "button";
  button.addEventListener("click", () => {
    if (state.mode === "computer" && state.round.turn === "O") return;
    play(index);
  });
  $("board").append(button);
  return button;
});
function name(mark) {
  return state.mode === "computer" && mark === "O"
    ? "Computer"
    : state.names[mark].trim() || (mark === "X" ? "Player one" : "Player two");
}
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    $("storage-note").hidden = false;
  }
}
function play(index) {
  if (matchResult(state)) return;
  const next = move(state.round, index);
  if (next === state.round) return;
  state.round = next;
  const end = result(next.board);
  if (end) state.scores[end.winner]++;
  render();
}
function render() {
  clearTimeout(timer);
  const end = result(state.round.board);
  const final = matchResult(state);
  const thinking =
    !end && state.mode === "computer" && state.round.turn === "O";
  $("status").textContent = final
    ? final.winner === "draw"
      ? "Match drawn."
      : `${name(final.winner)} wins the match!`
    : end
      ? end.winner === "draw"
        ? "A well-played draw."
        : `${name(end.winner)} wins!`
      : thinking
        ? "Computer is thinking…"
        : `${name(state.round.turn)}'s turn`;
  $("round").textContent =
    `ROUND ${String(state.roundNumber).padStart(2, "0")} OF ${state.roundLimit}`;
  $("match-result").hidden = !final;
  if (final) {
    $("match-summary").textContent =
      `${name("X")}: ${state.scores.X} · ${name("O")}: ${state.scores.O} · Draws: ${state.scores.draw}. ${final.played} of ${state.roundLimit} ${state.roundLimit === 1 ? "round" : "rounds"} played${final.remaining ? " — lead secured early" : ""}.`;
  }
  $("keyboard-help").textContent = final
    ? "Match complete. Choose Play again for a fresh match."
    : "Tab to a square. Enter or Space to make your move.";
  const displayedMark = final?.winner || end?.winner || state.round.turn;
  $("turn").textContent = displayedMark === "draw" ? "=" : displayedMark;
  $("turn").className =
    `turn-badge ${displayedMark === "draw" ? "" : displayedMark.toLowerCase()}`;
  cells.forEach((cell, index) => {
    const mark = state.round.board[index];
    cell.textContent = mark || "";
    cell.className = `cell ${mark?.toLowerCase() || ""} ${end?.line.includes(index) ? "winning" : ""}`;
    cell.setAttribute(
      "aria-label",
      `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}: ${mark || "empty"}`,
    );
    cell.setAttribute(
      "aria-disabled",
      String(Boolean(mark || end || thinking)),
    );
  });
  $("next").innerHTML =
    `${final ? "Play again" : end ? "Next round" : "Restart round"} <span aria-hidden="true">↗</span>`;
  $("undo").disabled =
    Boolean(final) ||
    (state.mode === "computer"
      ? !state.round.board.includes("X")
      : state.round.history.length === 0);
  for (const mark of ["X", "O"]) {
    $(`score-${mark.toLowerCase()}`).textContent = state.scores[mark];
    $(`label-${mark.toLowerCase()}`).textContent = name(mark);
  }
  $("score-draw").textContent = state.scores.draw;
  $("mode").value = state.mode;
  $("difficulty").value = state.difficulty;
  $("difficulty-field").hidden = state.mode !== "computer";
  $("name-o").disabled = state.mode === "computer";
  $("name-o").value = state.mode === "computer" ? "Computer" : state.names.O;
  $("o-label").textContent =
    state.mode === "computer" ? "Computer" : "Player two";
  save();
  if (thinking)
    timer = setTimeout(
      () => play(chooseMove(state.round.board, state.difficulty)),
      400,
    );
}
function resetMatch() {
  $("round-limit").value = state.roundLimit;
  $("rounds-feedback").textContent = "";
  state.scores = { X: 0, O: 0, draw: 0 };
  state.roundNumber = 1;
  state.round = freshRound();
  render();
}
$("next").addEventListener("click", () => {
  if (matchResult(state)) {
    resetMatch();
    cells[0].focus();
    return;
  }
  const completed = Boolean(result(state.round.board));
  const starter = completed ? other(state.round.starter) : state.round.starter;
  if (completed) state.roundNumber++;
  state.round = freshRound(starter);
  render();
  cells[0].focus();
});
$("undo").addEventListener("click", () => {
  if (matchResult(state)) return;
  const end = result(state.round.board);
  if (end) state.scores[end.winner]--;
  state.round = undo(state.round, state.mode === "computer");
  render();
});
for (const field of ["mode", "difficulty"])
  $(field).addEventListener("change", (event) => {
    state[field] = event.target.value;
    resetMatch();
  });
for (const mark of ["X", "O"]) {
  const input = $(`name-${mark.toLowerCase()}`);
  input.value = state.names[mark];
  input.addEventListener("input", () => {
    state.names[mark] = input.value;
    render();
  });
}
$("round-limit").value = state.roundLimit;
$("rounds-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const limit = $("round-limit").valueAsNumber;
  if (!validRoundLimit(limit)) return;
  if (limit !== state.roundLimit) {
    state.roundLimit = limit;
    resetMatch();
  }
  $("rounds-feedback").textContent =
    `Match set to ${limit} ${limit === 1 ? "round" : "rounds"}.`;
});
$("reset").addEventListener("click", () => {
  $("reset-dialog").returnValue = "cancel";
  $("reset-dialog").showModal();
});
$("reset-dialog").addEventListener("close", () => {
  if ($("reset-dialog").returnValue === "reset") resetMatch();
});
render();

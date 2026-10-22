export const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
export const other = (mark) => (mark === "X" ? "O" : "X");
export function result(board) {
  const line = LINES.find(
    ([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c],
  );
  return line
    ? { winner: board[line[0]], line }
    : board.every(Boolean)
      ? { winner: "draw", line: [] }
      : null;
}
export function freshRound(starter = "X") {
  return { board: Array(9).fill(null), history: [], turn: starter, starter };
}
export function move(round, index) {
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index > 8 ||
    round.board[index] ||
    result(round.board)
  )
    return round;
  const board = [...round.board];
  board[index] = round.turn;
  return {
    ...round,
    board,
    history: [...round.history, index],
    turn: other(round.turn),
  };
}
export function undo(round, computer = false) {
  const history = [...round.history];
  if (!history.length) return round;
  if (computer) {
    // Return to the last human decision, retaining a computer opening move.
    const lastHuman = history.findLastIndex(
      (_, index) =>
        (index % 2 === 0 ? round.starter : other(round.starter)) === "X",
    );
    if (lastHuman === -1) return round;
    history.length = lastHuman;
  } else history.pop();
  return history.reduce(
    (state, index) => move(state, index),
    freshRound(round.starter),
  );
}
export function chooseMove(board, difficulty = "hard", random = Math.random) {
  if (result(board)) return null;
  const available = board.flatMap((mark, i) => (mark ? [] : [i]));
  if (difficulty === "easy" || (difficulty === "medium" && random() < 0.35))
    return available[Math.floor(random() * available.length)];
  function evaluate(cells, turn, depth) {
    const end = result(cells);
    if (end)
      return end.winner === "O"
        ? 10 - depth
        : end.winner === "X"
          ? depth - 10
          : 0;
    const scores = cells.flatMap((mark, index) => {
      if (mark) return [];
      const next = [...cells];
      next[index] = turn;
      return [evaluate(next, other(turn), depth + 1)];
    });
    return turn === "O" ? Math.max(...scores) : Math.min(...scores);
  }
  let best = -Infinity,
    choice = available[0];
  for (const index of available) {
    const next = [...board];
    next[index] = "O";
    const score = evaluate(next, "X", 0);
    if (score > best) {
      best = score;
      choice = index;
    }
  }
  return choice;
}

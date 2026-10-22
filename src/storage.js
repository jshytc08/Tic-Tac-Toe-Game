import { freshRound, move, result } from "./game.js";
import { DEFAULT_ROUND_LIMIT, validRoundLimit } from "./match.js";
export const STORAGE_KEY = "little-games.tic-tac-toe.v1";
export function initialState() {
  return {
    mode: "local",
    difficulty: "medium",
    names: { X: "", O: "" },
    scores: { X: 0, O: 0, draw: 0 },
    roundNumber: 1,
    roundLimit: DEFAULT_ROUND_LIMIT,
    round: freshRound(),
  };
}
export function restore(raw) {
  const base = initialState();
  try {
    const data = JSON.parse(raw);
    if (
      !data ||
      !["local", "computer"].includes(data.mode) ||
      !["easy", "medium", "hard"].includes(data.difficulty)
    )
      return base;
    if (
      !["X", "O"].every(
        (mark) =>
          typeof data.names?.[mark] === "string" &&
          data.names[mark].length <= 24,
      )
    )
      return base;
    if (
      !["X", "O", "draw"].every(
        (mark) =>
          Number.isSafeInteger(data.scores?.[mark]) &&
          data.scores[mark] >= 0 &&
          data.scores[mark] < 1000000,
      )
    )
      return base;
    if (
      !Number.isSafeInteger(data.roundNumber) ||
      data.roundNumber < 1 ||
      data.roundNumber > 3000001
    )
      return base;
    if (!Array.isArray(data.round?.history) || data.round.history.length > 9)
      return base;
    // Keep played legacy rounds intact; empty ones can adopt fair turn order.
    const starter =
      data.round.starter ??
      (data.round.history.length
        ? "X"
        : data.roundNumber % 2 === 0
          ? "O"
          : "X");
    if (!["X", "O"].includes(starter)) return base;
    let round = freshRound(starter);
    for (const index of data.round.history) {
      const next = move(round, index);
      if (next === round) return base;
      round = next;
    }
    const end = result(round.board);
    if (end && data.scores[end.winner] < 1) return base;
    const roundLimit =
      data.roundLimit ?? Math.max(DEFAULT_ROUND_LIMIT, data.roundNumber);
    if (!validRoundLimit(roundLimit) || data.roundNumber > roundLimit)
      return base;
    const completed = data.scores.X + data.scores.O + data.scores.draw;
    if (completed !== data.roundNumber - 1 + Number(Boolean(end))) return base;
    return {
      ...base,
      mode: data.mode,
      difficulty: data.difficulty,
      names: data.names,
      scores: data.scores,
      roundNumber: data.roundNumber,
      roundLimit,
      round,
    };
  } catch {
    return base;
  }
}

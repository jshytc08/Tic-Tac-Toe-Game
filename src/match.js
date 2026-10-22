import { result } from "./game.js";

export const DEFAULT_ROUND_LIMIT = 5;
export function validRoundLimit(value) {
  return Number.isInteger(value) && value >= 1 && value <= 99;
}
export function matchResult(state) {
  if (!result(state.round.board)) return null;
  const remaining = Math.max(0, state.roundLimit - state.roundNumber);
  const lead = state.scores.X - state.scores.O;
  if (remaining > 0 && Math.abs(lead) <= remaining) return null;
  return {
    winner: lead === 0 ? "draw" : lead > 0 ? "X" : "O",
    played: state.roundNumber,
    remaining,
  };
}

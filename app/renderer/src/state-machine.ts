import type { ActionsConfig, PetState } from "../../shared/types";

export function stateDurationMs(state: PetState, actions: ActionsConfig): number {
  if (state === "dragging" || state === "paused") {
    return 0;
  }
  return actions[state]?.durationMs ?? 2500;
}

export function isTemporaryState(state: PetState): boolean {
  return state === "clicked" || state === "eat" || state === "play_fight" || state === "sleep";
}

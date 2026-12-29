// Pure state for the animated hub mascot.
export const IDLE_SPRITE = "assets/sprites/monsters/monster-purple.svg";
export const REACT_SPRITE = "assets/sprites/monsters/monster-surprised.svg";
export const REACT_DURATION_MS = 900;

export function createHubCharacterState() {
  return { mood: "idle", sprite: IDLE_SPRITE, taps: 0 };
}

export function triggerReaction(state) {
  return { mood: "surprised", sprite: REACT_SPRITE, taps: state.taps + 1 };
}

export function resetReaction(state) {
  return { mood: "idle", sprite: IDLE_SPRITE, taps: state.taps };
}

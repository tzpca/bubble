import test from "node:test";
import assert from "node:assert/strict";
import {
  IDLE_SPRITE,
  REACT_SPRITE,
  REACT_DURATION_MS,
  createHubCharacterState,
  triggerReaction,
  resetReaction
} from "../../js/hub-character.js";

test("AC-1: hub character exports the existing idle and surprised sprites", () => {
  assert.equal(IDLE_SPRITE, "assets/sprites/monsters/monster-purple.svg");
  assert.equal(REACT_SPRITE, "assets/sprites/monsters/monster-surprised.svg");
  assert.equal(REACT_DURATION_MS, 900);
});

test("AC-1: hub character starts idle with the purple monster and no taps", () => {
  assert.deepEqual(createHubCharacterState(), {
    mood: "idle",
    sprite: "assets/sprites/monsters/monster-purple.svg",
    taps: 0
  });
});

test("AC-1: triggering a reaction shows the surprised monster, counts taps, and does not mutate", () => {
  const initial = Object.freeze(createHubCharacterState());
  const first = Object.freeze(triggerReaction(initial));
  assert.notEqual(first, initial);
  assert.deepEqual(first, {
    mood: "surprised",
    sprite: "assets/sprites/monsters/monster-surprised.svg",
    taps: 1
  });
  assert.deepEqual(initial, { mood: "idle", sprite: IDLE_SPRITE, taps: 0 });

  const second = triggerReaction(first);
  assert.deepEqual(second, { mood: "surprised", sprite: REACT_SPRITE, taps: 2 });
  assert.equal(first.taps, 1);
});

test("AC-1: resetting a reaction returns to idle and preserves the tap count without mutating", () => {
  const reacting = Object.freeze(triggerReaction(triggerReaction(createHubCharacterState())));
  const reset = resetReaction(reacting);
  assert.notEqual(reset, reacting);
  assert.deepEqual(reset, {
    mood: "idle",
    sprite: "assets/sprites/monsters/monster-purple.svg",
    taps: 2
  });
  assert.deepEqual(reacting, { mood: "surprised", sprite: REACT_SPRITE, taps: 2 });
  assert.deepEqual(triggerReaction(reset), { mood: "surprised", sprite: REACT_SPRITE, taps: 3 });
});

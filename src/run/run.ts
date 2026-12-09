// The rules of one play-through. Pure: no Phaser, no clock, no randomness (ADR 0001).

export type RunState = Readonly<{
  hearts: number;
  lives: number;
  kibble: number;
  status: "playing" | "levelComplete";
}>;

export const MAX_HEARTS = 3;
const START_LIVES = 7;
const KIBBLE_PER_LIFE = 100;

export type RunEvent = { type: "kibbleCollected" } | { type: "goalReached" };

export function newRun(): RunState {
  return { hearts: MAX_HEARTS, lives: START_LIVES, kibble: 0, status: "playing" };
}

export function applyEvent(state: RunState, event: RunEvent): RunState {
  if (state.status !== "playing") return state;
  switch (event.type) {
    case "kibbleCollected": {
      const kibble = state.kibble + 1;
      return { ...state, kibble, lives: kibble % KIBBLE_PER_LIFE === 0 ? state.lives + 1 : state.lives };
    }
    case "goalReached":
      return { ...state, status: "levelComplete" };
    default:
      return assertNever(event);
  }
}

// A new event type that is not handled above fails the type check here.
function assertNever(event: never): never {
  throw new Error(`unhandled Run event: ${JSON.stringify(event)}`);
}

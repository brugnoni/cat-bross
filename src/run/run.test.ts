import { describe, expect, it } from "vitest";
import { applyEvent, newRun, type RunState } from "./run";

function collectKibble(state: RunState, times: number): RunState {
  for (let i = 0; i < times; i++) state = applyEvent(state, { type: "kibbleCollected" });
  return state;
}

describe("Run", () => {
  it("starts with 3 Hearts, 7 Lives and no Kibble", () => {
    expect(newRun()).toMatchObject({ hearts: 3, lives: 7, kibble: 0 });
  });

  it("counts each Kibble collected", () => {
    expect(collectKibble(newRun(), 3).kibble).toBe(3);
  });

  it("grants one extra Life on the 100th Kibble, not before", () => {
    const run99 = collectKibble(newRun(), 99);
    expect(run99.lives).toBe(7);
    expect(collectKibble(run99, 1).lives).toBe(8);
  });

  it("keeps counting Kibble past 100 and grants another Life at 200", () => {
    const run = collectKibble(newRun(), 250);
    expect(run).toMatchObject({ kibble: 250, lives: 9 });
  });

  it("is playing until the Cat reaches the Goal, then the Level is complete", () => {
    expect(newRun().status).toBe("playing");
    expect(applyEvent(newRun(), { type: "goalReached" }).status).toBe("levelComplete");
  });

  it("ignores every event once the Level is complete", () => {
    const done = applyEvent(collectKibble(newRun(), 2), { type: "goalReached" });
    expect(collectKibble(done, 5)).toEqual(done);
    expect(applyEvent(done, { type: "goalReached" })).toBe(done);
  });
});

import { describe, it, expect } from "vitest";
import { applyRoutineOrder, getMovedRoutineIds } from "./routineOrder";

const ROUTINES = [
  { id: "a", title: "Water" },
  { id: "b", title: "Read" },
  { id: "c", title: "Walk" },
];

describe("applyRoutineOrder", () => {
  it("puts the routines in the listed order", () => {
    expect(
      applyRoutineOrder(ROUTINES, ["c", "a", "b"]).map((routine) => routine.id),
    ).toEqual(["c", "a", "b"]);
  });

  it("keeps the routines left out after the listed ones", () => {
    expect(
      applyRoutineOrder(ROUTINES, ["c"]).map((routine) => routine.id),
    ).toEqual(["c", "a", "b"]);
  });

  it("ignores unknown ids and does not change the list it receives", () => {
    const before = structuredClone(ROUTINES);

    expect(applyRoutineOrder(ROUTINES, ["x", "b"]).map((r) => r.id)).toEqual([
      "b",
      "a",
      "c",
    ]);
    expect(ROUTINES).toEqual(before);
  });
});

describe("getMovedRoutineIds", () => {
  it("moves a routine up and down by one place", () => {
    expect(getMovedRoutineIds(ROUTINES, "b", -1)).toEqual(["b", "a", "c"]);
    expect(getMovedRoutineIds(ROUTINES, "b", 1)).toEqual(["a", "c", "b"]);
  });

  it("returns null at the ends of the list or for an unknown id", () => {
    expect(getMovedRoutineIds(ROUTINES, "a", -1)).toBeNull();
    expect(getMovedRoutineIds(ROUTINES, "c", 1)).toBeNull();
    expect(getMovedRoutineIds(ROUTINES, "x", 1)).toBeNull();
  });
});

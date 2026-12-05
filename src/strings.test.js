import { describe, expect, it } from "vitest";
import { strings } from "./strings";

const { en, tr } = strings;

describe("percent formatting", () => {
  it("puts the sign after the number in English and before it in Turkish", () => {
    expect(en.formatPercent(33)).toBe("33%");
    expect(en.calendarPercent(100)).toBe("100%");
    expect(tr.formatPercent(33)).toBe("%33");
    expect(tr.calendarPercent(100)).toBe("%100");
  });
});

describe("English count strings", () => {
  it.each([
    ["streakDays", [1], "1 day", [3], "3 days"],
    ["taskCountLabel", [1], "1 task", [9], "9 tasks"],
    ["tokensExpiryDays", [1], "1 day", [30], "30 days"],
    ["calendarTaskDaysLabel", [1], "Tasks on 1 day", [4], "Tasks on 4 days"],
    ["moreTasksLabel", [1], "+1 more task", [2], "+2 more tasks"],
    ["projectDoneMore", [1], "+1 more task", [5], "+5 more tasks"],
    ["moreRoutinesLabel", [1], "+1 more routine", [2], "+2 more routines"],
    ["moreProjectsLabel", [1], "+1 more project", [2], "+2 more projects"],
    [
      "moreTodayTasksLabel",
      [1],
      "1 more task · all of today",
      [2],
      "2 more tasks · all of today",
    ],
    [
      "moreDaysLabel",
      [1],
      "+1 more day · make it wide to see all",
      [2],
      "+2 more days · make it wide to see all",
    ],
    [
      "projectProgressAria",
      [0, 1],
      "0 of 1 task completed",
      [2, 6],
      "2 of 6 tasks completed",
    ],
    [
      "projectCardStepsAria",
      [1, 1],
      "1 of 1 step completed",
      [2, 4],
      "2 of 4 steps completed",
    ],
    [
      "routineStreakMessage",
      ["Read", 1],
      "You've kept up Read for 1 day.",
      ["Read", 5],
      "You've kept up Read for 5 days.",
    ],
  ])("%s uses the singular for one", (key, one, singular, many, plural) => {
    expect(en[key](...one)).toBe(singular);
    expect(en[key](...many)).toBe(plural);
  });

  it("leaves the Turkish strings unchanged", () => {
    expect(tr.streakDays(1)).toBe("1 gün");
    expect(tr.taskCountLabel(1)).toBe("1 görev");
  });
});

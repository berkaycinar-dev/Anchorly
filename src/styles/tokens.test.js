import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// Tests run from the project root.
const css = readFileSync(resolve("src/styles/tokens.css"), "utf8");

// Every block that defines a full palette (the :root default and each theme).
const themes = [
  ...css.matchAll(/([^{}]+)\{([^{}]*--color-bg-page[^{}]*)\}/g),
].map(([, selector, body]) => ({
  name: selector.trim().split("\n").pop().trim(),
  colors: Object.fromEntries(
    [...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map(
      ([, name, value]) => [name, value],
    ),
  ),
}));

function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((index) => parseInt(hex.slice(index, index + 2), 16) / 255)
    .map((value) =>
      value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first, second) {
  const [light, dark] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );

  return (light + 0.05) / (dark + 0.05);
}

const BACKGROUNDS = ["color-bg-page", "color-bg-card", "color-bg-input"];

describe("theme tokens", () => {
  it("finds the default palette and all seven themes", () => {
    expect(themes).toHaveLength(8);
  });

  describe.each(themes)("$name", ({ colors }) => {
    it.each(BACKGROUNDS)(
      "draws form control edges at 3:1 or more on %s",
      (background) => {
        expect(
          contrast(colors["color-border-input"], colors[background]),
        ).toBeGreaterThanOrEqual(3);
      },
    );

    it.each(["color-text-primary", "color-text-secondary", "color-text-muted"])(
      "keeps %s at 4.5:1 or more on cards and the page",
      (text) => {
        for (const background of ["color-bg-page", "color-bg-card"]) {
          expect(
            contrast(colors[text], colors[background]),
          ).toBeGreaterThanOrEqual(4.5);
        }
      },
    );
  });
});

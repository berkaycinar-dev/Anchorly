import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { renderApp } from "./test/renderApp";

beforeEach(() => {
  localStorage.setItem("language", JSON.stringify("en"));
});

describe("skip link", () => {
  it("is the first stop when tabbing into the page", async () => {
    const user = userEvent.setup();
    renderApp("/");

    await user.tab();

    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveFocus();
  });

  it("moves focus to the main content without changing the address", async () => {
    const user = userEvent.setup();
    renderApp("/");

    await user.click(screen.getByRole("link", { name: "Skip to content" }));

    expect(screen.getByRole("main")).toHaveFocus();
    expect(window.location.hash).toBe("");
  });

  it("uses the Turkish label when the app is in Turkish", () => {
    localStorage.setItem("language", JSON.stringify("tr"));
    renderApp("/");

    expect(
      screen.getByRole("link", { name: "İçeriğe atla" }),
    ).toBeInTheDocument();
  });
});

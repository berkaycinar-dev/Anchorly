import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { renderApp } from "./test/renderApp";
import { getSidebarLink } from "./test/queries";

beforeEach(() => {
  localStorage.setItem("language", JSON.stringify("en"));
});

describe("page heading", () => {
  it.each([
    ["/", "Dashboard"],
    ["/today", "Today"],
    ["/routine", "Daily Routine"],
    ["/calendar", "Calendar"],
    ["/archive", "Archive"],
    ["/projects", "Projects"],
    ["/settings", "Settings"],
  ])("gives %s a single h1 named %s", (path, name) => {
    renderApp(path);

    const headings = screen.getAllByRole("heading", { level: 1 });

    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveAccessibleName(name);
  });

  it.each([
    ["/archive", "Archive"],
    ["/projects", "Projects"],
  ])("shows the title of %s only once", (path, name) => {
    renderApp(path);

    expect(screen.getAllByRole("heading", { name })).toHaveLength(1);
  });

  it("leaves focus alone on the first load", () => {
    renderApp("/calendar");

    expect(document.body).toHaveFocus();
  });

  it("moves focus to the new page's heading after using the sidebar", async () => {
    const user = userEvent.setup();
    renderApp("/");

    await user.click(getSidebarLink("Calendar"));

    expect(
      screen.getByRole("heading", { level: 1, name: "Calendar" }),
    ).toHaveFocus();
  });

  it("does the same for the Today page, which draws its own heading", async () => {
    const user = userEvent.setup();
    renderApp("/");

    await user.click(getSidebarLink(/^Today/));

    expect(
      screen.getByRole("heading", { level: 1, name: "Today" }),
    ).toHaveFocus();
  });

  it("keeps the new task field focused after the n shortcut", async () => {
    const user = userEvent.setup();
    renderApp("/");

    await user.keyboard("n");

    await waitFor(() => {
      expect(screen.getByPlaceholderText("Add a new task...")).toHaveFocus();
    });
  });
});

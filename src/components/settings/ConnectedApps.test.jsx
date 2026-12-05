import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { strings } from "../../strings";
import { renderWithAuth } from "../../test/renderWithAuth";
import ConnectedApps from "./ConnectedApps";

const t = strings.en;
const CONNECTION = {
  id: "3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f",
  clientName: "claude.ai",
  redirectHost: "claude.ai",
  scopes: ["tasks:read", "routines:write"],
  createdAt: "2026-12-05T10:00:00.000Z",
  lastUsedAt: "2026-12-05T11:00:00.000Z",
};

function renderApps(api) {
  return renderWithAuth(<ConnectedApps t={t} language="en" />, { api });
}

describe("ConnectedApps", () => {
  it("lists connected apps with host, date and scopes", async () => {
    renderApps({ listConnections: vi.fn().mockResolvedValue([CONNECTION]) });

    const list = await screen.findByRole("list", {
      name: t.connectionsListLabel,
    });
    const [item] = within(list).getAllByRole("listitem");

    expect(item).toHaveTextContent("claude.ai");
    expect(item).toHaveTextContent("via claude.ai");
    expect(item).toHaveTextContent("Connected: Dec 5, 2026");
    expect(item).toHaveTextContent(
      "Read tasks, Add, change and check off routines",
    );
  });

  it("says when nothing is connected", async () => {
    renderApps({ listConnections: vi.fn().mockResolvedValue([]) });

    expect(await screen.findByText(t.connectionsEmpty)).toBeInTheDocument();
  });

  it("disconnects an app", async () => {
    const user = userEvent.setup();
    const revokeConnection = vi.fn().mockResolvedValue();
    renderApps({
      listConnections: vi.fn().mockResolvedValue([CONNECTION]),
      revokeConnection,
    });

    await user.click(
      await screen.findByRole("button", {
        name: t.connectionsDisconnectLabel("claude.ai"),
      }),
    );

    expect(revokeConnection).toHaveBeenCalledWith(CONNECTION.id);
    expect(await screen.findByText(t.connectionsEmpty)).toBeInTheDocument();
    expect(
      await screen.findByText(t.connectionsDisconnected),
    ).toBeInTheDocument();
  });

  it("offers a retry when the list cannot be loaded", async () => {
    const user = userEvent.setup();
    const listConnections = vi
      .fn()
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce([]);
    renderApps({ listConnections });

    await user.click(
      await screen.findByRole("button", { name: t.accountRetry }),
    );

    expect(await screen.findByText(t.connectionsEmpty)).toBeInTheDocument();
    expect(listConnections).toHaveBeenCalledTimes(2);
  });
});

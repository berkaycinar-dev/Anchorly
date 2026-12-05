import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ACCESS_TOKEN_SCOPES } from "../../constants/accessTokens";
import { ApiError } from "../../data/api/ApiError";
import { strings } from "../../strings";
import { renderWithAuth } from "../../test/renderWithAuth";
import AccessTokensPanel from "./AccessTokensPanel";

const t = strings.en;
const SECRET = `anc_${"x".repeat(43)}`;

const TOKENS = [
  {
    id: "t1",
    name: "Claude Code",
    prefix: "anc_AbCdEf",
    scopes: ["tasks:read", "tasks:write"],
    createdAt: "2026-12-01T10:00:00.000Z",
    lastUsedAt: "2026-12-03T10:00:00.000Z",
    expiresAt: "2027-03-01T10:00:00.000Z",
  },
  {
    id: "t2",
    name: "Backup script",
    prefix: "anc_ZyXwVu",
    scopes: ["projects:read"],
    createdAt: "2026-11-01T10:00:00.000Z",
    lastUsedAt: null,
    expiresAt: null,
  },
];

function renderPanel(api) {
  return renderWithAuth(<AccessTokensPanel t={t} language="en" />, {
    api: {
      listConnections: vi.fn().mockResolvedValue([]),
      getMcpResourceUrl: vi.fn().mockRejectedValue(new Error("off")),
      ...api,
    },
  });
}

function createdToken(overrides = {}) {
  return {
    id: "t3",
    name: "Laptop",
    prefix: "anc_xxxxxx",
    scopes: ACCESS_TOKEN_SCOPES,
    createdAt: "2026-12-04T10:00:00.000Z",
    lastUsedAt: null,
    expiresAt: "2027-03-04T10:00:00.000Z",
    token: SECRET,
    ...overrides,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("AccessTokensPanel", () => {
  it("lists tokens with prefix, scopes, last use and expiry", async () => {
    renderPanel({ listAccessTokens: vi.fn().mockResolvedValue(TOKENS) });

    expect(screen.getByText(t.tokensLoading)).toHaveAttribute("role", "status");

    const list = await screen.findByRole("list", { name: t.tokensListLabel });
    const [first, second] = within(list).getAllByRole("listitem");

    expect(first).toHaveTextContent("Claude Code");
    expect(first).toHaveTextContent("anc_AbCdEf…");
    expect(first).toHaveTextContent("Read tasks, Add and change tasks");
    expect(first).toHaveTextContent(/Last used: Dec 3, 2026/);
    expect(first).toHaveTextContent(/Expires: Mar 1, 2027/);
    expect(second).toHaveTextContent(t.tokensNeverUsed);
    expect(second).toHaveTextContent(t.tokensExpiryNever);
  });

  it("says when there are no tokens", async () => {
    renderPanel({ listAccessTokens: vi.fn().mockResolvedValue([]) });

    expect(await screen.findByText(t.tokensEmpty)).toBeInTheDocument();
  });

  it("offers a retry when the list cannot be loaded", async () => {
    const user = userEvent.setup();
    const listAccessTokens = vi
      .fn()
      .mockRejectedValueOnce(new ApiError({ status: 500 }))
      .mockResolvedValueOnce(TOKENS);
    renderPanel({ listAccessTokens });

    expect(await screen.findByText(t.tokensLoadError)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: t.accountRetry }));

    expect(await screen.findByText("Claude Code")).toBeInTheDocument();
  });

  it("creates a token with the chosen scopes and lifetime and shows it once", async () => {
    const user = userEvent.setup();
    const createAccessToken = vi
      .fn()
      .mockResolvedValue(
        createdToken({ scopes: ["tasks:read", "projects:read"] }),
      );
    renderPanel({
      listAccessTokens: vi.fn().mockResolvedValue([]),
      createAccessToken,
    });

    await screen.findByText(t.tokensEmpty);
    await user.type(
      screen.getByRole("textbox", { name: t.tokensNameLabel }),
      "  Laptop ",
    );
    await user.click(
      screen.getByRole("checkbox", {
        name: new RegExp(t.tokensScopeNames["tasks:write"]),
      }),
    );
    await user.click(
      screen.getByRole("checkbox", {
        name: new RegExp(t.tokensScopeNames["routines:read"]),
      }),
    );
    await user.click(
      screen.getByRole("checkbox", {
        name: new RegExp(t.tokensScopeNames["routines:write"]),
      }),
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: t.tokensExpiryLabel }),
      t.tokensExpiryNever,
    );
    await user.click(screen.getByRole("button", { name: t.tokensCreate }));

    expect(createAccessToken).toHaveBeenCalledWith({
      name: "Laptop",
      scopes: ["tasks:read", "projects:read", "projects:write"],
      expiresInDays: null,
    });

    const region = await screen.findByRole("region", {
      name: t.tokensCreatedTitle,
    });

    expect(within(region).getByText(t.tokensCreatedWarning)).toBeVisible();
    expect(
      within(region).getByRole("textbox", {
        name: t.tokensValueLabel("Laptop"),
      }),
    ).toHaveValue(SECRET);
    expect(
      screen.getByRole("heading", { name: t.tokensCreatedTitle }),
    ).toHaveFocus();
    expect(
      within(screen.getByRole("list", { name: t.tokensListLabel })).getByText(
        "Laptop",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: t.tokensNameLabel }),
    ).toHaveValue("");

    await user.click(screen.getByRole("button", { name: t.tokensDone }));

    expect(screen.queryByDisplayValue(SECRET)).toBeNull();
    expect(document.body).not.toHaveTextContent(SECRET);
  });

  it("sends the default lifetime of 90 days", async () => {
    const user = userEvent.setup();
    const createAccessToken = vi.fn().mockResolvedValue(createdToken());
    renderPanel({
      listAccessTokens: vi.fn().mockResolvedValue([]),
      createAccessToken,
    });

    await user.type(
      await screen.findByRole("textbox", { name: t.tokensNameLabel }),
      "Laptop",
    );
    await user.click(screen.getByRole("button", { name: t.tokensCreate }));

    expect(createAccessToken).toHaveBeenCalledWith({
      name: "Laptop",
      scopes: ACCESS_TOKEN_SCOPES,
      expiresInDays: 90,
    });
  });

  it("copies the new token to the clipboard", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue(undefined);
    renderPanel({
      listAccessTokens: vi.fn().mockResolvedValue([]),
      createAccessToken: vi.fn().mockResolvedValue(createdToken()),
    });

    await user.type(
      await screen.findByRole("textbox", { name: t.tokensNameLabel }),
      "Laptop",
    );
    await user.click(screen.getByRole("button", { name: t.tokensCreate }));
    await user.click(
      await screen.findByRole("button", {
        name: `${t.tokensCopy}: ${t.tokensValueLabel("Laptop")}`,
      }),
    );

    expect(writeText).toHaveBeenCalledWith(SECRET);
    expect(await screen.findByText(t.tokensCopied)).toBeInTheDocument();
  });

  it("asks for a name and at least one scope before sending", async () => {
    const user = userEvent.setup();
    const createAccessToken = vi.fn();
    renderPanel({
      listAccessTokens: vi.fn().mockResolvedValue([]),
      createAccessToken,
    });

    await user.click(
      await screen.findByRole("button", { name: t.tokensCreate }),
    );

    const name = screen.getByRole("textbox", { name: t.tokensNameLabel });

    expect(name).toHaveAccessibleDescription(t.tokensNameRequired);
    expect(name).toHaveFocus();

    await user.type(name, "Laptop");

    for (const scope of ACCESS_TOKEN_SCOPES) {
      await user.click(
        screen.getByRole("checkbox", {
          name: new RegExp(t.tokensScopeNames[scope]),
        }),
      );
    }

    await user.click(screen.getByRole("button", { name: t.tokensCreate }));

    expect(
      screen.getByRole("group", { name: t.tokensScopesLabel }),
    ).toHaveAccessibleDescription(t.tokensScopesRequired);
    expect(createAccessToken).not.toHaveBeenCalled();
  });

  it("explains the limit on active tokens", async () => {
    const user = userEvent.setup();
    renderPanel({
      listAccessTokens: vi.fn().mockResolvedValue(TOKENS),
      createAccessToken: vi
        .fn()
        .mockRejectedValue(
          new ApiError({ status: 409, code: "TOKEN_LIMIT_REACHED" }),
        ),
    });

    await user.type(
      await screen.findByRole("textbox", { name: t.tokensNameLabel }),
      "Laptop",
    );
    await user.click(screen.getByRole("button", { name: t.tokensCreate }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      t.tokensLimitReached(10),
    );
  });

  it("revokes a token", async () => {
    const user = userEvent.setup();
    const revokeAccessToken = vi.fn().mockResolvedValue(undefined);
    renderPanel({
      listAccessTokens: vi.fn().mockResolvedValue(TOKENS),
      revokeAccessToken,
    });

    await user.click(
      await screen.findByRole("button", {
        name: t.tokensRevokeLabel("Backup script"),
      }),
    );

    expect(revokeAccessToken).toHaveBeenCalledWith("t2");
    await waitFor(() => {
      expect(screen.queryByText("Backup script")).toBeNull();
    });
    expect(screen.getByText(t.tokensRevoked)).toBeInTheDocument();
    expect(screen.getByText("Claude Code")).toBeInTheDocument();
  });
});

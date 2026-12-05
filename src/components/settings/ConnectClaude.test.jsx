import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CLAUDE_TOKEN_SCOPES,
  buildClaudeCodeCommand,
  buildClaudeDesktopConfig,
} from "../../constants/accessTokens";
import { ApiError } from "../../data/api/ApiError";
import { strings } from "../../strings";
import { renderWithAuth } from "../../test/renderWithAuth";
import AccessTokensPanel from "./AccessTokensPanel";
import ConnectClaude from "./ConnectClaude";

const t = strings.en;
const SECRET = `anc_${"c".repeat(43)}`;

function token(overrides = {}) {
  return {
    id: "t1",
    name: "Laptop",
    prefix: "anc_aaaaaa",
    scopes: ["tasks:read"],
    createdAt: "2026-12-01T10:00:00.000Z",
    lastUsedAt: null,
    expiresAt: null,
    ...overrides,
  };
}

function created() {
  return {
    ...token({ id: "new", name: "Claude", scopes: CLAUDE_TOKEN_SCOPES }),
    token: SECRET,
  };
}

function renderPanel(api) {
  return renderWithAuth(<AccessTokensPanel t={t} language="en" />, {
    api: {
      listConnections: vi.fn().mockResolvedValue([]),
      getMcpResourceUrl: vi.fn().mockRejectedValue(new Error("off")),
      ...api,
    },
  });
}

function connectButton(name = t.claudeConnect) {
  return screen.findByRole("button", { name });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Connect to Claude", () => {
  it("builds commands that carry only the token", () => {
    expect(buildClaudeCodeCommand(SECRET)).toBe(
      `claude mcp add anchorly -s user -e ANCHORLY_TOKEN=${SECRET} -- npx -y github:berkaycinar-dev/anchorly-mcp`,
    );
    expect(JSON.parse(buildClaudeDesktopConfig(SECRET))).toEqual({
      mcpServers: {
        anchorly: {
          command: "npx",
          args: ["-y", "github:berkaycinar-dev/anchorly-mcp"],
          env: { ANCHORLY_TOKEN: SECRET },
        },
      },
    });
  });

  it("creates a Claude token with the MCP scopes and shows the command once", async () => {
    const user = userEvent.setup();
    const createAccessToken = vi.fn().mockResolvedValue(created());
    renderPanel({
      listAccessTokens: vi.fn().mockResolvedValue([]),
      createAccessToken,
      revokeAccessToken: vi.fn(),
    });

    await user.click(await connectButton());

    expect(createAccessToken).toHaveBeenCalledWith({
      name: "Claude",
      scopes: CLAUDE_TOKEN_SCOPES,
      expiresInDays: 365,
    });

    const region = await screen.findByRole("region", {
      name: t.claudeResultTitle,
    });

    expect(
      screen.getByRole("heading", { name: t.claudeResultTitle }),
    ).toHaveFocus();
    expect(within(region).getByText(t.claudeSecretWarning)).toBeVisible();
    expect(
      within(region).getByRole("textbox", { name: t.claudeCodeFieldLabel }),
    ).toHaveValue(buildClaudeCodeCommand(SECRET));
    expect(within(region).getByText(t.claudeCodeHint)).toBeVisible();
    expect(
      within(screen.getByRole("list", { name: t.tokensListLabel })).getByText(
        "Claude",
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: t.tokensDone }));

    expect(document.body).not.toHaveTextContent(SECRET);
    expect(screen.queryByDisplayValue(new RegExp(SECRET))).toBeNull();
    expect(await connectButton(t.claudeRegenerate)).toBeInTheDocument();
  });

  it("switches to the Claude Desktop configuration with tabs and arrow keys", async () => {
    const user = userEvent.setup();
    renderPanel({
      listAccessTokens: vi.fn().mockResolvedValue([]),
      createAccessToken: vi.fn().mockResolvedValue(created()),
      revokeAccessToken: vi.fn(),
    });

    await user.click(await connectButton());

    const codeTab = await screen.findByRole("tab", { name: t.claudeTabCode });
    const desktopTab = screen.getByRole("tab", { name: t.claudeTabDesktop });

    expect(codeTab).toHaveAttribute("aria-selected", "true");
    expect(desktopTab).toHaveAttribute("tabindex", "-1");

    codeTab.focus();
    await user.keyboard("{ArrowRight}");

    expect(desktopTab).toHaveFocus();
    expect(desktopTab).toHaveAttribute("aria-selected", "true");

    const panel = screen.getByRole("tabpanel", { name: t.claudeTabDesktop });

    expect(
      within(panel).getByRole("textbox", { name: t.claudeDesktopFieldLabel }),
    ).toHaveValue(buildClaudeDesktopConfig(SECRET));
    expect(within(panel).getByText(t.claudeDesktopHint)).toBeVisible();
    expect(
      screen.queryByRole("tabpanel", { name: t.claudeTabCode }),
    ).toBeNull();
  });

  it("copies the command", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue(undefined);
    renderPanel({
      listAccessTokens: vi.fn().mockResolvedValue([]),
      createAccessToken: vi.fn().mockResolvedValue(created()),
      revokeAccessToken: vi.fn(),
    });

    await user.click(await connectButton());
    await user.click(
      await screen.findByRole("button", {
        name: `${t.tokensCopy}: ${t.claudeCodeFieldLabel}`,
      }),
    );

    expect(writeText).toHaveBeenCalledWith(buildClaudeCodeCommand(SECRET));
    expect(await screen.findByText(t.claudeCopied)).toBeInTheDocument();
  });

  it("offers to create the token again and revokes the old one afterwards", async () => {
    const user = userEvent.setup();
    const calls = [];
    const createAccessToken = vi.fn(async () => {
      calls.push("create");
      return created();
    });
    const revokeAccessToken = vi.fn(async (id) => {
      calls.push(`revoke ${id}`);
    });
    renderPanel({
      listAccessTokens: vi
        .fn()
        .mockResolvedValue([token({ id: "old", name: "Claude" }), token()]),
      createAccessToken,
      revokeAccessToken,
    });

    expect(await screen.findByText(t.claudeExisting)).toBeInTheDocument();
    await user.click(await connectButton(t.claudeRegenerate));

    expect(calls).toEqual(["create", "revoke old"]);
    await screen.findByRole("region", { name: t.claudeResultTitle });

    const list = screen.getByRole("list", { name: t.tokensListLabel });

    expect(within(list).getAllByText("Claude")).toHaveLength(1);
    expect(within(list).getByText("Laptop")).toBeInTheDocument();
  });

  it("revokes the old token first when the limit is reached", async () => {
    const user = userEvent.setup();
    const calls = [];
    const tokens = [
      token({ id: "old", name: "Claude" }),
      ...Array.from({ length: 9 }, (_, index) =>
        token({ id: `t${index}`, name: `Token ${index}` }),
      ),
    ];
    renderPanel({
      listAccessTokens: vi.fn().mockResolvedValue(tokens),
      createAccessToken: vi.fn(async () => {
        calls.push("create");
        return created();
      }),
      revokeAccessToken: vi.fn(async (id) => {
        calls.push(`revoke ${id}`);
      }),
    });

    await user.click(await connectButton(t.claudeRegenerate));

    expect(calls).toEqual(["revoke old", "create"]);
  });

  it("explains a failure and keeps the button", async () => {
    const user = userEvent.setup();
    renderPanel({
      listAccessTokens: vi
        .fn()
        .mockResolvedValue(
          Array.from({ length: 10 }, (_, index) =>
            token({ id: `t${index}`, name: `Token ${index}` }),
          ),
        ),
      createAccessToken: vi
        .fn()
        .mockRejectedValue(
          new ApiError({ status: 409, code: "TOKEN_LIMIT_REACHED" }),
        ),
      revokeAccessToken: vi.fn(),
    });

    await user.click(await connectButton());

    expect(await screen.findByRole("alert")).toHaveTextContent(
      t.tokensLimitReached(10),
    );
    expect(screen.getByRole("button", { name: t.claudeConnect })).toBeEnabled();
  });
});

describe("Connect to Claude on the web and mobile", () => {
  function renderConnect(getMcpResourceUrl) {
    renderWithAuth(
      <ConnectClaude
        t={t}
        tokens={[]}
        onCreated={vi.fn()}
        onRevoked={vi.fn()}
      />,
      { api: { getMcpResourceUrl } },
    );
  }

  it("shows the connector address the API reports", async () => {
    renderConnect(
      vi.fn().mockResolvedValue("https://api.anchorly.example/mcp"),
    );

    expect(
      await screen.findByDisplayValue("https://api.anchorly.example/mcp"),
    ).toBeInTheDocument();
    expect(screen.getByText(t.claudeRemoteTitle)).toBeInTheDocument();
  });

  it("hides it when the API has no remote endpoint", async () => {
    const getMcpResourceUrl = vi.fn().mockRejectedValue(new Error("404"));

    renderConnect(getMcpResourceUrl);

    await vi.waitFor(() => expect(getMcpResourceUrl).toHaveBeenCalled());
    expect(screen.queryByText(t.claudeRemoteTitle)).not.toBeInTheDocument();
  });
});

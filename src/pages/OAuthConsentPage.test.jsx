import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AUTH_STATUS } from "../auth/authStatus";
import { ApiError } from "../data/api/ApiError";
import { strings } from "../strings";
import { renderWithAuth } from "../test/renderWithAuth";
import OAuthConsentPage from "./OAuthConsentPage";

const t = strings.en;
const DETAILS = {
  clientName: "claude.ai",
  redirectHost: "claude.ai",
  scopes: ["tasks:read", "tasks:write"],
};
const REDIRECT =
  "https://claude.ai/api/mcp/auth_callback?code=ancc_x&state=s&iss=https%3A%2F%2Fapi.example";

function renderConsent({
  path = "/account?request=signed-request",
  ...options
} = {}) {
  const onLeave = vi.fn();
  const view = renderWithAuth(<OAuthConsentPage t={t} onLeave={onLeave} />, {
    path,
    ...options,
    api: {
      getOAuthRequest: vi.fn().mockResolvedValue(DETAILS),
      decideOAuthRequest: vi.fn().mockResolvedValue({ redirectTo: REDIRECT }),
      ...options.api,
    },
  });

  return { ...view, onLeave };
}

function renderEnabled(options = {}) {
  return renderConsent(options);
}

it("is unavailable when accounts are off", () => {
  renderConsent({ status: AUTH_STATUS.disabled, user: null });

  expect(
    screen.getByRole("heading", { name: t.oauthInvalidTitle }),
  ).toBeInTheDocument();
});

describe("OAuthConsentPage", () => {
  it("shows who asks, where the user returns and what it may do", async () => {
    renderEnabled();

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: t.oauthTitle("claude.ai"),
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(t.oauthSubtitle("claude.ai"))).toBeInTheDocument();
    expect(
      screen.getByText(t.oauthSignedInAs("dev@anchorly.local")),
    ).toBeInTheDocument();

    const scopes = within(screen.getByRole("list"));

    expect(scopes.getByText("Read tasks")).toBeInTheDocument();
    expect(scopes.getByText("Add and change tasks")).toBeInTheDocument();
  });

  it("approves and sends the browser back to the app", async () => {
    const user = userEvent.setup();
    const decideOAuthRequest = vi
      .fn()
      .mockResolvedValue({ redirectTo: REDIRECT });
    const { onLeave } = renderEnabled({ api: { decideOAuthRequest } });

    await user.click(await screen.findByRole("button", { name: t.oauthAllow }));

    expect(decideOAuthRequest).toHaveBeenCalledWith({
      request: "signed-request",
      approve: true,
    });
    expect(onLeave).toHaveBeenCalledWith(REDIRECT);
    expect(
      await screen.findByText(t.oauthLeavingBody("claude.ai")),
    ).toBeInTheDocument();
  });

  it("denies and still returns to the app", async () => {
    const user = userEvent.setup();
    const decideOAuthRequest = vi.fn().mockResolvedValue({
      redirectTo: "https://claude.ai/api/mcp/auth_callback?error=access_denied",
    });
    const { onLeave } = renderEnabled({ api: { decideOAuthRequest } });

    await user.click(await screen.findByRole("button", { name: t.oauthDeny }));

    expect(decideOAuthRequest).toHaveBeenCalledWith({
      request: "signed-request",
      approve: false,
    });
    expect(onLeave).toHaveBeenCalledWith(
      "https://claude.ai/api/mcp/auth_callback?error=access_denied",
    );
  });

  it("sends signed-out users to sign in and back here", () => {
    renderEnabled({ status: AUTH_STATUS.signedOut, user: null });

    const location = screen.getByTestId("location");

    expect(location).toHaveTextContent("/login");
    expect(new URLSearchParams(location.dataset.search).get("next")).toBe(
      "/oauth/consent?request=signed-request",
    );
  });

  it.each([["/account?error=invalid_client"], ["/account"]])(
    "explains an invalid request at %s",
    async (path) => {
      renderEnabled({ path });

      expect(
        screen.getByRole("heading", { name: t.oauthInvalidTitle }),
      ).toBeInTheDocument();
    },
  );

  it("explains an expired request", async () => {
    renderEnabled({
      api: {
        getOAuthRequest: vi.fn().mockRejectedValue(
          new ApiError({
            status: 400,
            code: "INVALID_OAUTH_REQUEST",
            message: "expired",
          }),
        ),
      },
    });

    expect(
      await screen.findByRole("heading", { name: t.oauthInvalidTitle }),
    ).toBeInTheDocument();
  });

  it("keeps the buttons when the decision fails", async () => {
    const user = userEvent.setup();
    const { onLeave } = renderEnabled({
      api: {
        decideOAuthRequest: vi
          .fn()
          .mockRejectedValue(
            new ApiError({ status: 0, code: "NETWORK_ERROR", message: "down" }),
          ),
      },
    });

    await user.click(await screen.findByRole("button", { name: t.oauthAllow }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: t.oauthAllow })).toBeEnabled();
    expect(onLeave).not.toHaveBeenCalled();
  });
});

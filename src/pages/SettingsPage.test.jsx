import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "../auth/AuthContext";
import { AUTH_STATUS } from "../auth/authStatus";
import ToastProvider from "../components/toast/ToastProvider";
import { strings } from "../strings";
import SettingsPage from "./SettingsPage";

const t = strings.en;

function fakeInstallStore(status, install = vi.fn(async () => "accepted")) {
  return { getStatus: () => status, subscribe: () => () => {}, install };
}

function renderSettings({ installPromptStore, auth } = {}) {
  return render(
    <MemoryRouter useTransitions={false}>
      <ToastProvider closeLabel="Close">
        <AuthContext.Provider
          value={auth ?? { status: AUTH_STATUS.signedOut, user: null }}
        >
          <SettingsPage
            t={t}
            theme="gray"
            setTheme={vi.fn()}
            language="en"
            setLanguage={vi.fn()}
            fontFamily="Inter"
            setFontFamily={vi.fn()}
            weekStartDay="monday"
            setWeekStartDay={vi.fn()}
            installPromptStore={installPromptStore}
          />
        </AuthContext.Provider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe("SettingsPage", () => {
  it("hides access tokens from guests", () => {
    renderSettings();

    expect(
      screen.queryByRole("button", { name: t.settingsCategoryTokens }),
    ).toBeNull();
  });

  it("shows access tokens to signed-in users", async () => {
    const user = userEvent.setup();
    const listAccessTokens = vi.fn().mockResolvedValue([]);
    renderSettings({
      auth: {
        status: AUTH_STATUS.signedIn,
        user: { id: "u1", email: "dev@anchorly.local", displayName: "Dev" },
        api: {
          listAccessTokens,
          listConnections: vi.fn().mockResolvedValue([]),
          getMcpResourceUrl: vi.fn().mockRejectedValue(new Error("off")),
        },
      },
    });

    await user.click(
      screen.getByRole("button", { name: t.settingsCategoryTokens }),
    );

    expect(
      screen.getByRole("heading", { level: 3, name: t.settingsCategoryTokens }),
    ).toBeInTheDocument();
    expect(await screen.findByText(t.tokensEmpty)).toBeInTheDocument();
    expect(listAccessTokens).toHaveBeenCalledTimes(1);
  });

  it("links to the privacy notice and the terms under About", async () => {
    const user = userEvent.setup();
    renderSettings();

    await user.click(
      screen.getByRole("button", { name: t.settingsCategoryAbout }),
    );

    expect(
      screen.getByRole("heading", { level: 3, name: t.settingsCategoryAbout }),
    ).toBeInTheDocument();
    expect(screen.getByText(t.settingsPrivacyDescription)).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: `${t.settingsOpenDocument}: ${t.legalPrivacyTitle}`,
      }),
    ).toHaveAttribute("href", "/privacy");
    expect(
      screen.getByRole("link", {
        name: `${t.settingsOpenDocument}: ${t.legalTermsTitle}`,
      }),
    ).toHaveAttribute("href", "/terms");
  });

  it("installs the app from About when the browser offers it", async () => {
    const user = userEvent.setup();
    const install = vi.fn(async () => "accepted");
    renderSettings({
      installPromptStore: fakeInstallStore("available", install),
    });

    await user.click(
      screen.getByRole("button", { name: t.settingsCategoryAbout }),
    );

    expect(screen.getByText(t.settingsInstallTitle)).toBeInTheDocument();
    expect(screen.getByText(t.settingsInstallDescription)).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: t.settingsInstallButton }),
    );
    expect(install).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["installed", t.settingsInstallInstalled],
    ["ios", t.settingsInstallIos],
    ["unavailable", t.settingsInstallUnavailable],
  ])("explains instead of showing a button when %s", async (status, text) => {
    const user = userEvent.setup();
    renderSettings({ installPromptStore: fakeInstallStore(status) });

    await user.click(
      screen.getByRole("button", { name: t.settingsCategoryAbout }),
    );

    expect(screen.getByText(text)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: t.settingsInstallButton }),
    ).not.toBeInTheDocument();
  });
});

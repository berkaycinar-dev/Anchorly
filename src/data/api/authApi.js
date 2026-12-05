export const EXPORT_TIMEOUT_MS = 60000;

export default function createAuthApi(client) {
  function startSession(session) {
    client.setAccessToken(session.accessToken);
    return session;
  }

  function clearSession() {
    client.setAccessToken(null);
  }

  return {
    client,
    clearSession,

    async register(input) {
      return startSession(
        await client.request("POST", "/auth/register", {
          auth: false,
          body: input,
        }),
      );
    },

    async login(input) {
      return startSession(
        await client.request("POST", "/auth/login", {
          auth: false,
          body: input,
        }),
      );
    },

    refreshSession(options) {
      return client.refreshSession(options);
    },

    async logout() {
      try {
        await client.request("POST", "/auth/logout");
      } finally {
        clearSession();
      }
    },

    async verifyEmail(token) {
      const { user } = await client.request("POST", "/auth/verify-email", {
        auth: false,
        body: { token },
      });
      return user;
    },

    async resendVerification() {
      await client.request("POST", "/auth/resend-verification");
    },

    async forgotPassword(email) {
      await client.request("POST", "/auth/forgot-password", {
        auth: false,
        body: { email },
      });
    },

    async resetPassword({ token, password }) {
      await client.request("POST", "/auth/reset-password", {
        auth: false,
        body: { token, password },
      });
    },

    async getMe() {
      const { user } = await client.request("GET", "/me");
      return user;
    },

    async updateMe(patch) {
      const { user } = await client.request("PATCH", "/me", { body: patch });
      return user;
    },

    async acceptTerms() {
      const { user } = await client.request("POST", "/me/terms", {
        body: { accept: true },
      });
      return user;
    },

    async changePassword({ currentPassword, newPassword }) {
      await client.request("POST", "/me/password", {
        body: { currentPassword, newPassword },
      });
    },

    async requestEmailChange({ newEmail, password }) {
      const { pendingEmail } = await client.request("POST", "/me/email", {
        body: { newEmail, password },
      });
      return pendingEmail;
    },

    async confirmEmailChange(token) {
      const { user } = await client.request(
        "POST",
        "/auth/confirm-email-change",
        { auth: false, body: { token } },
      );
      return user;
    },

    async deleteAccount(password) {
      await client.request("DELETE", "/me", { body: { password } });
      clearSession();
    },

    listSessions() {
      return client.request("GET", "/me/sessions");
    },

    async revokeSession(sessionId) {
      await client.request(
        "DELETE",
        `/me/sessions/${encodeURIComponent(sessionId)}`,
      );
    },

    async revokeOtherSessions() {
      await client.request("DELETE", "/me/sessions");
    },

    listAccessTokens() {
      return client.request("GET", "/me/tokens");
    },

    createAccessToken({ name, scopes, expiresInDays }) {
      return client.request("POST", "/me/tokens", {
        body: { name, scopes, expiresInDays },
      });
    },

    async revokeAccessToken(tokenId) {
      await client.request(
        "DELETE",
        `/me/tokens/${encodeURIComponent(tokenId)}`,
      );
    },

    // OAuth consent for remote MCP clients such as Claude's connectors.
    getOAuthRequest(request) {
      return client.request(
        "GET",
        `/oauth/consent?request=${encodeURIComponent(request)}`,
        { auth: false },
      );
    },

    decideOAuthRequest({ request, approve }) {
      return client.request("POST", "/oauth/consent", {
        body: { request, approve },
      });
    },

    // The API's remote MCP address (<api>/mcp), from its OAuth protected
    // resource metadata. Fails when the API has OAuth turned off.
    async getMcpResourceUrl() {
      const { resource } = await client.request(
        "GET",
        "/.well-known/oauth-protected-resource",
        { auth: false },
      );

      return resource;
    },

    listConnections() {
      return client.request("GET", "/me/connections");
    },

    async revokeConnection(connectionId) {
      await client.request(
        "DELETE",
        `/me/connections/${encodeURIComponent(connectionId)}`,
      );
    },

    exportData() {
      return client.request("GET", "/me/export", {
        timeoutMs: EXPORT_TIMEOUT_MS,
      });
    },
  };
}

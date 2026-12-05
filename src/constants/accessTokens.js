// Keep in step with ACCESS_TOKEN_SCOPES and ACCESS_TOKEN_EXPIRY_DAYS in the
// API's src/constants/personalAccessTokens.js.
export const ACCESS_TOKEN_SCOPES = [
  "tasks:read",
  "tasks:write",
  "projects:read",
  "projects:write",
  "routines:read",
  "routines:write",
];

export const ACCESS_TOKEN_EXPIRY_DAYS = [7, 30, 90, 365];

export const DEFAULT_ACCESS_TOKEN_EXPIRY_DAYS = 90;

export const MAX_ACTIVE_ACCESS_TOKENS = 10;

// "Connect to Claude": one token for the Anchorly MCP server
// (github.com/berkaycinar-dev/anchorly-mcp) with the scopes its tools use.
export const CLAUDE_TOKEN_NAME = "Claude";

export const CLAUDE_TOKEN_SCOPES = [
  "tasks:read",
  "tasks:write",
  "projects:read",
  "projects:write",
  "routines:read",
  "routines:write",
];

export const CLAUDE_TOKEN_EXPIRY_DAYS = 365;

export const MCP_SERVER_PACKAGE = "github:berkaycinar-dev/anchorly-mcp";

// The MCP server uses Anchorly's live API unless ANCHORLY_API_URL is set,
// so the token is the only value the commands need.
export function buildClaudeCodeCommand(token) {
  return `claude mcp add anchorly -s user -e ANCHORLY_TOKEN=${token} -- npx -y ${MCP_SERVER_PACKAGE}`;
}

export function buildClaudeDesktopConfig(token) {
  return JSON.stringify(
    {
      mcpServers: {
        anchorly: {
          command: "npx",
          args: ["-y", MCP_SERVER_PACKAGE],
          env: { ANCHORLY_TOKEN: token },
        },
      },
    },
    null,
    2,
  );
}

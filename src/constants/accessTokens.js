// Keep in step with ACCESS_TOKEN_SCOPES and ACCESS_TOKEN_EXPIRY_DAYS in the
// API's src/constants/personalAccessTokens.js.
export const ACCESS_TOKEN_SCOPES = [
  "tasks:read",
  "tasks:write",
  "projects:read",
  "routines:read",
];

export const ACCESS_TOKEN_EXPIRY_DAYS = [7, 30, 90, 365];

export const DEFAULT_ACCESS_TOKEN_EXPIRY_DAYS = 90;

export const MAX_ACTIVE_ACCESS_TOKENS = 10;

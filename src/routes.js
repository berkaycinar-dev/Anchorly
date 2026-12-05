import { matchPath } from "react-router";

export const routes = [
  { key: "Dashboard", path: "/", titleKey: "dashboard" },
  { key: "Today", path: "/today", titleKey: "today" },
  { key: "Daily Routine", path: "/routine", titleKey: "dailyRoutine" },
  { key: "Calendar", path: "/calendar", titleKey: "calendar" },
  { key: "Archive", path: "/archive", titleKey: "archive" },
  { key: "Projects", path: "/projects", titleKey: "projects" },
  { key: "Settings", path: "/settings", titleKey: "settings" },
];

export const authRoutes = [
  { key: "Login", path: "/login", titleKey: "signIn" },
  { key: "Register", path: "/register", titleKey: "signUp" },
  { key: "Forgot", path: "/forgot-password", titleKey: "authForgotTitle" },
  { key: "Reset", path: "/reset-password", titleKey: "authResetTitle" },
  { key: "Verify", path: "/verify-email", titleKey: "verifySuccessTitle" },
  {
    key: "ConfirmEmail",
    path: "/confirm-email",
    titleKey: "confirmEmailSuccessTitle",
  },
];

export const legalRoutes = [
  { key: "Privacy", path: "/privacy", titleKey: "legalPrivacyTitle" },
  { key: "Terms", path: "/terms", titleKey: "legalTermsTitle" },
];

// Where Anchorly's OAuth server sends people to approve an app such as a
// Claude connector. Shown without the app shell, signed in or not.
export const oauthConsentRoute = {
  key: "OAuthConsent",
  path: "/oauth/consent",
  titleKey: "oauthConsentPageTitle",
};

export const accountRoute = {
  key: "Account",
  path: "/account",
  titleKey: "accountPageLink",
};

// The page's h1. Focus moves here after navigation so screen readers announce the new page.
export const PAGE_TITLE_ID = "page-title";

export const PROJECT_DETAIL_PATH = "/projects/:projectId";

export const ARCHIVE_SERIES_PATH = "/archive/series/:groupId";

export function getProjectPath(projectId) {
  return `/projects/${encodeURIComponent(projectId)}`;
}

export function getArchiveSeriesPath(groupId) {
  return `/archive/series/${encodeURIComponent(groupId)}`;
}

export function getRouteForPathname(pathname) {
  const route = routes.find((candidate) => matchPath(candidate.path, pathname));

  if (route) {
    return route;
  }

  if (matchPath(accountRoute.path, pathname)) {
    return accountRoute;
  }

  if (matchPath(PROJECT_DETAIL_PATH, pathname)) {
    return routes.find((candidate) => candidate.key === "Projects");
  }

  if (matchPath(ARCHIVE_SERIES_PATH, pathname)) {
    return routes.find((candidate) => candidate.key === "Archive");
  }

  return null;
}

export function getAuthRouteForPathname(pathname) {
  return (
    authRoutes.find((candidate) => matchPath(candidate.path, pathname)) ?? null
  );
}

export function getOAuthConsentRouteForPathname(pathname) {
  return matchPath(oauthConsentRoute.path, pathname) ? oauthConsentRoute : null;
}

export function getLegalRouteForPathname(pathname) {
  return (
    legalRoutes.find((candidate) => matchPath(candidate.path, pathname)) ?? null
  );
}

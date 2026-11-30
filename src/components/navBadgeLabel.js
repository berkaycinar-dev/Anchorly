const BADGE_LABEL_KEYS = {
  Today: "navBadgeToday",
  "Daily Routine": "navBadgeRoutine",
  Projects: "navBadgeProjects",
};

// What a nav badge's number means, for screen readers. The number alone would
// be read as part of the link name ("Today3").
export function getNavBadgeLabel(t, routeKey, count) {
  const labelKey = BADGE_LABEL_KEYS[routeKey];

  return labelKey ? t[labelKey](count) : String(count);
}

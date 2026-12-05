**🌐 Language / Dil:** English | [Türkçe](README.tr.md)

# Anchorly

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Tested%20with-Vitest-6E9F18?logo=vitest&logoColor=white)
![Storage](https://img.shields.io/badge/Data-Stored%20in%20browser-orange)

Anchorly is a task and habit dashboard built with React. Daily tasks, routines, a calendar and projects live in one place, and without an account the data never leaves the browser. With an account it is stored on the server and synced across devices.

**Live demo:** https://anchorly-app.vercel.app/

| Dashboard (light theme)                                         | Dashboard (dark theme)                                        |
| --------------------------------------------------------------- | ------------------------------------------------------------- |
| ![Dashboard, light theme](docs/screenshots/dashboard-light.png) | ![Dashboard, dark theme](docs/screenshots/dashboard-dark.png) |
| **Today**                                                       | **Daily Routine**                                             |
| ![Today page](docs/screenshots/today.png)                       | ![Daily routine week view](docs/screenshots/routine.png)      |
| **Calendar**                                                    | **Projects**                                                  |
| ![Calendar page](docs/screenshots/calendar.png)                 | ![Projects board](docs/screenshots/projects.png)              |

---

## Features

- **7 pages:** Dashboard, Today, Daily Routine, Calendar, Archive, Projects and Settings.
- **Dashboard:** greeting, task counters (today, completed, in progress, overdue), a completion donut and a weekly productivity chart.
- **Tasks:** category and date for each task, search, All / Active / Completed filters, and a detail dialog with description, steps and file attachments (up to 1 MB each).
- **Repeating tasks:** daily or weekly. Upcoming occurrences are generated 120 days ahead. A series can be stopped from its archive page: the unfinished repeats after today are removed, past and completed ones stay, and no new repeats are added.
- **Drag and drop:** reorder active tasks with the mouse, by long-pressing on touch screens, or with the keyboard.
- **Daily Routine:** habit tracking in a monthly table with month navigation. On phones, a day strip with routine cards. Each routine's options menu renames it and moves it up or down.
- **Calendar:** month and week views, with quick add on any day. On phones, a day picker with an agenda list.
- **Archive:** a list of all tasks, filtered by status and date range.
- **Projects:** group tasks under a project and manage them from one page.
- **Responsive layout:** works from 375 px phones to desktop screens: a bottom tab bar on phones, an icon sidebar on tablets and the full sidebar on desktop.
- **Installable app (PWA):** Anchorly can be installed from the browser or from Settings > About. The installed app opens offline from a cached app shell (API calls are never cached), and on iOS the settings page explains Add to Home Screen.
- **Page addresses:** every page has its own URL, so the browser's back button and bookmarks work.
- **Personalisation:** 7 themes (gray, purple, blue, red, green, pink, black), Turkish and English, three fonts (Inter, Poppins, Manrope), week starting on Monday or Sunday.
- **Account security:** change the email address from the account page with a confirmation link, and get a clear message when a new password appears in a known data breach.
- **Security headers:** the site is served with a strict Content Security Policy (scripts, styles and connections only from the site itself), no framing, `nosniff` and a narrow `Permissions-Policy`. Fonts are bundled with the app, so no request goes to Google Fonts.
- **Legal pages:** a privacy notice (with the KVKK information notice) and terms of use at `/privacy` and `/terms`, in Turkish and English, open to everyone. Sign-up needs a consent checkbox, and signed-in users are asked again when the terms change.
- **Keyboard shortcut:** press `n` outside a text field to jump to Today and focus the new task input.
- **Correct local dates:** "today" follows the local time zone and refreshes itself at midnight.
- **Data safety:**
  - A corrupt value in `localStorage` does not crash the app. It is kept under a `:corrupt` key and the app falls back to defaults.
  - A banner appears when the browser storage is full or unavailable.
  - Data saved by older versions (numeric ids) is migrated to UUIDs automatically on startup.
- **Demo data:** the first launch adds a few sample tasks dated relative to today, so the app is never empty.

---

## Tech stack

- React 19
- Vite 8
- vite-plugin-pwa (Workbox service worker)
- React Router 8
- dnd-kit for drag and drop
- Vanilla CSS (no UI library)
- Vitest and Testing Library for tests
- ESLint and Prettier
- GitHub Actions (lint, tests and build on every push)

---

## Getting started

Requires Node.js 22 (22.22.2 or newer recommended).

```bash
git clone https://github.com/berkaycinar-dev/Anchorly.git
cd Anchorly
npm install
npm run dev
```

### Running with the backend (accounts, optional)

Accounts are switched off by default; without the flag the app makes no API requests and keeps everything in the browser. To try sign-in locally with [anchorly-api](https://github.com/berkaycinar-dev/anchorly-api):

1. Start anchorly-api on `http://localhost:3000` with `AUTH_COOKIE_PATH=/api/auth` in its `.env`.
2. Copy `.env.example` to `.env.local` and set `VITE_AUTH_ENABLED=true`.
3. Run `npm run dev`. Vite forwards `/api/*` to the backend (`/api/auth/login` → `/auth/login`), so the browser sees a single origin and the `HttpOnly` refresh cookie works without CORS.

The access token stays in memory only. A refresh is attempted on start only if this browser has signed in before (`authSessionHint` in `localStorage`, which holds `"1"` and no token).

---

## Scripts

| Command                | What it does                         |
| ---------------------- | ------------------------------------ |
| `npm run dev`          | Start the development server         |
| `npm run build`        | Create a production build in `dist/` |
| `npm run preview`      | Serve the production build locally   |
| `npm run lint`         | Run ESLint                           |
| `npm test`             | Run all tests once                   |
| `npm run test:watch`   | Run tests in watch mode              |
| `npm run format`       | Format the project with Prettier     |
| `npm run format:check` | Check formatting without writing     |

Tests run with the time zone fixed to `Europe/Istanbul`, so date logic is tested around local midnight.

---

## Folder structure

```text
src/
├── components/     AddTaskBar, BottomNav, CalendarAgenda, DateField,
│   │               Header, Icon (+ navIcons), Logo, MobileBrandBar,
│   │               RoutineDayView, Sidebar, StorageToasts,
│   │               TaskDetailModal, TaskDetailPanel, TaskList, TimeField
│   ├── dashboard/  dashboard cards and the card editor
│   ├── account/, archive/, auth/, calendar/, data/, legal/,
│   │   projects/, routine/, settings/, taskDetail/
│   │               page and section components
│   ├── toast/      ToastProvider
│   └── ui/         Alert, Button, Card, TextField
├── constants/      initialData.js (demo data), settings.js (themes, defaults),
│                   dashboardCards.js, legal.js
├── auth/           AuthProvider, useAuth, cross-tab channel
├── data/           DataProvider, useRepository, useRepositorySnapshot
│   ├── api/        API client (token refresh), auth API calls
│   ├── contracts/  contract tests every repository must pass
│   ├── local/      localStorage repositories, migrations, storage status
│   ├── localImport/ moving browser data into an account
│   └── outbox/     queue of changes made while offline
├── hooks/          useProjects, useRoutines, useSettings, useTasks,
│                   useToday, useDragSensors, useMediaQuery, useSidebar
├── lib/            id.js
├── pages/          Dashboard, Today, DailyRoutine, Calendar, Archive,
│                   Projects, Settings, Account, Legal, sign-in and sign-up pages
├── pwa/            install prompt (useInstallPrompt), useThemeColor
├── styles/         tokens.css (the seven themes), base, layout,
│                   components/, pages/
├── test/           test setup and fixtures
├── utils/          categoryHelpers, dateHelpers, routineStats, taskHelpers
├── App.jsx         App shell, page switching, AuthProvider, DataProvider
├── config.js       Feature flags (VITE_AUTH_ENABLED)
├── routes.js       Page paths
├── strings.js      Turkish and English texts
└── main.jsx        Entry point, runs data migrations before rendering
```

---

## Known limitations

- Without an account, data is stored in the browser (`localStorage`). It is not synced between devices or browsers, and the browser limits its size.
- The backend runs on a free hosting plan and sleeps after 15 minutes without requests, so the first request after a pause can take up to a minute.
- Emails (verification, password reset, email change) go out through Resend in test mode, so only the account owner's address receives them until a domain is verified. The backend lives in a separate repository: [anchorly-api](https://github.com/berkaycinar-dev/anchorly-api).
- The contact address in the legal texts is a placeholder (`privacy@anchorly.invalid` in `src/constants/legal.js`) until the domain is set up.

---

## Roadmap

- [x] A URL for every page with React Router
- [x] Toast notifications
- [x] Continuous integration with GitHub Actions
- [x] Data access layer: repositories behind a `DataProvider`
- [x] Mobile layout
- [x] Backend, database and authentication for cross-device data ([anchorly-api](https://github.com/berkaycinar-dev/anchorly-api)), with offline changes synced later
- [x] Deployment: frontend on Vercel, API on Render, PostgreSQL on Neon
- [x] Security hardening: Content Security Policy and other headers, self-hosted fonts, email change, breached password message, dependency audit in CI and Dependabot
- [x] Legal pages: privacy notice, terms of use and recorded consent
- [ ] Email delivery to every address (needs a verified domain)
- [ ] Keyboard and screen reader accessibility review
- [x] Installable web app (PWA) with an offline app shell
- [ ] Android app

---

## License

This project was built for personal and portfolio purposes.

---

**Developer:** [berkaycinar-dev](https://github.com/berkaycinar-dev)

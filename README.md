# Study Planner

[![CI](https://github.com/Anmolkhadka797/study-planner/actions/workflows/ci.yml/badge.svg)](https://github.com/Anmolkhadka797/study-planner/actions/workflows/ci.yml)

A browser-based planner for students. Add assignments by course, see what is overdue or due this week, track progress per course, and log time with a 25-minute focus timer. Data is saved in `localStorage`, so there is no account or server to set up.

[Open the live demo](https://anmolkhadka797.github.io/study-planner/)

## Features

- Tasks with course, due date, and priority, sorted so the most urgent open work is first
- Summary tiles: open, due this week, overdue, completed
- Progress bar for each course
- Focus timer that records how many focus minutes you completed today
- Input validation with inline error messages
- Responsive layout with light and dark themes, labelled controls, and keyboard-friendly forms

## Tech stack

HTML · CSS · JavaScript (ES modules, no framework or build step) · Node's built-in test runner · GitHub Actions

## Run it

Any static file server works because the app uses ES modules (opening `index.html` directly from disk will not work):

```bash
npm start
```

Then open <http://localhost:5500>.

## Try a sample workflow

1. Add assignments from two courses with different deadlines.
2. Mark one task complete and review the course progress and open-task totals.
3. Start a focus session to track study time in the browser.

This is a local-first application: records live in the current browser, are not synced to other devices, and may be lost if site storage is cleared. Use fictional entries when sharing a demonstration.

## Run the tests

```bash
npm test
```

Requires Node 20 or newer. There are no dependencies to install.

## How it is organized

```text
index.html         page structure
css/style.css      styles
js/planner.js      pure logic: validation, sorting, progress, date math
js/storage.js      localStorage load and save with safe fallbacks
js/main.js         DOM rendering and event handling
tests/             unit tests for the logic in planner.js
```

The planner logic is kept free of DOM and storage code on purpose, so the rules for sorting, deadlines, and progress can be unit tested directly. Dates are parsed as local calendar dates rather than with `Date.parse`, which avoids off-by-one-day bugs across time zones.

## Possible next steps

- Edit existing tasks
- Export and import tasks as JSON
- Configurable timer lengths and break reminders

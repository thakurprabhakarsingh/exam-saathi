# ExamSaathi

A simple study, unit-checklist and revision tracker for AKTU / B.Tech students.

ExamSaathi helps a student answer three questions at a glance:

1. Which units are done, and which are still left?
2. How much of the syllabus is actually complete?
3. What should I revise or finish next?

## Features (v0.5)

- Six B.Tech 3rd-semester subjects with a 5-unit checklist each
- Year-wise PYQ tracker: tick each previous-year paper (2022–2026) per subject, with a per-subject count and an overall "papers done" summary
- Study streak calendar: last 28 days at a glance, current streak count, and today auto-marked when you complete a unit, PYQ, revision, target or focus session (or mark it manually)
- Overall progress bar that updates as units are completed
- Custom task list for today's targets
- 25-minute focus timer
- Dark / light mode toggle, remembered between visits (defaults to your system theme)
- Revision dates: mark a completed unit revised, see when it was last revised, and get a "Revision due" list for units not revised yet or last revised 3+ days ago
- Progress saved in the browser with `localStorage` — no login needed
- Mobile-friendly layout

## Run locally

No build step or dependencies. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Tech

- HTML5
- CSS3 (responsive layout, no framework)
- Vanilla JavaScript
- `localStorage` for persistence

## Roadmap

This project is being built step by step in public. See [ROADMAP.md](ROADMAP.md)
for what is done and what comes next.

## Author

Built by [Prabhakar Singh](https://github.com/thakurprabhakarsingh),
B.Tech CSE student at Kanpur Institute of Technology (AKTU).

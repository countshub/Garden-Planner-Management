# Garden Planner Management

Garden Planner Management is a local-first desktop app for planning and tracking your garden plantings, including succession schedules, CSV import, and printable tracking exports.

## Docs Index

- `README.md`: Project overview, key commands, and troubleshooting summary
- `docs/USER_GUIDE.md`: User-friendly day-to-day workflow and feature usage
- `docs/QUICKSTART.md`: Fastest path to run the app and complete first tasks
- `docs/SETUP.md`: Full setup, run modes, build commands, and troubleshooting

## What This App Does

- Import Almanac Garden Planner CSV data
- Track plantings through germination and transplant stages
- Plan succession plantings using interval-based schedules
- Export tracking sheets to PDF/CSV for print or spreadsheet workflows
- Filter tracking exports by plant, planting number (succession), and date

## Current Stack

- Desktop shell: Electron
- Backend: Node.js + Express + SQLite
- Frontend: React + Vite
- Optional CSV transformer: Python script in `python/transform_csv.py`

## Quick Start

From the project root:

```bash
npm install
npm run dev:desktop
```

That command starts backend, frontend, and Electron together.

## Useful Commands

```bash
# Run backend + frontend + electron
npm run dev:desktop

# Check startup health (expects services already running)
npm run check:startup

# Run startup check + smoke test (expects services already running)
npm run test

# Start stack, wait for readiness, run smoke test
npm run test:full

# Build frontend only
npm run build:frontend

# Build Windows installer
npm run dist
```

## How To Use

1. Open `Dashboard` and import Almanac CSV if needed.
2. Add or review plants in `Plants`.
3. Create succession batches in `Succession Planning`.
4. Track results in `Tracking`.
5. Use `Export PDF` / `Export CSV` in `Tracking` after applying filters.

## Tracking Filters and Exports

On the `Tracking` page, filters affect both on-screen data and exports.

Available filters:

- Plant
- Planting # (succession number)
- Month
- Day
- Date Scope (`Any`, `Sow indoors`, `Sow outdoors`, `Expected harvest`)

Example filter for mid-March lettuce succession #2:

- Plant: `lettuce`
- Planting #: `2`
- Month: `3`
- Day: `15`
- Date scope: `Any planned date` (or a specific scope)

Then click `Export PDF` or `Export CSV`.

PDF export behavior for print sheets:

- `Germinated` and `Planted` show a write-in box when value is `0`
- Otherwise, they show the actual number

## CSV Import Notes

You can import raw Almanac CSV directly in-app from `Dashboard`.

Optional Python transform workflow:

```bash
python python/transform_csv.py path/to/plant-list.csv -o data/transformed.csv
```

## Troubleshooting

### `npm run dev:desktop` fails

- Run `npm install` from root again.
- Ensure ports `3000` and `5000` are free.
- Try `npm run test:full` to auto-start and validate.

### `npm run test` fails immediately

`npm run test` expects the stack to already be running.

- Start app first with `npm run dev:desktop`, then run `npm run test`
- Or use `npm run test:full` to do everything in one command

### Frontend/backend health fails

- Frontend should respond at `http://localhost:3000`
- Backend health should respond at `http://localhost:5000/api/health`

## Documentation

- Friendly usage guide: `docs/USER_GUIDE.md`
- Setup details: `docs/SETUP.md`
- Quick start reference: `docs/QUICKSTART.md`

Happy gardening.

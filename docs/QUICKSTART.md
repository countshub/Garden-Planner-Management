# Quick Start

This is the shortest path to running and using Garden Planner Management.

## 1. Start The Desktop App

From project root:

```bash
npm install
npm run dev:desktop
```

This starts:

- Backend API at http://localhost:5000
- Frontend at http://localhost:3000
- Electron desktop window

## 2. Optional One-Command Validation

If you want startup + smoke tests in one command:

```bash
npm run test:full
```

## 3. First Use Flow

1. Open Dashboard and import Almanac CSV.
2. Review plants in Plants.
3. Create succession entries in Succession Planning.
4. Open Tracking and update Germinated/Planted counts.
5. Export filtered PDF or CSV.

## 4. Tracking Filters

Tracking supports filters that apply to table view and exports:

- Plant
- Planting #
- Month
- Day
- Date Scope (Any, Sow indoors, Sow outdoors, Expected harvest)

Example filter:

- Plant: lettuce
- Planting #: 2
- Month: 3
- Day: 15

Then export from Tracking with Export PDF or Export CSV.

## 5. Quick Troubleshooting

If `npm run dev:desktop` fails:

1. Run `npm install` again from root.
2. Check if ports 3000/5000 are already in use.
3. Run `npm run test:full` to auto-start and verify.

If `npm run test` fails immediately:

- It expects services to already be running.
- Start app first (`npm run dev:desktop`) or use `npm run test:full`.

## 6. Where To Go Next

- Friendly walkthrough: `docs/USER_GUIDE.md`
- Full setup and troubleshooting: `docs/SETUP.md`

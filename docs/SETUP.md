# Setup Guide

This guide covers full setup, run modes, and troubleshooting for Garden Planner Management.

## Prerequisites

- Node.js 18+
- npm
- Optional: Python 3.7+ for `python/transform_csv.py`

Check versions:

```bash
node --version
npm --version
python --version
```

## Install Dependencies

From project root:

```bash
npm install
```

This installs root dependencies and then backend/frontend dependencies via postinstall.

## Run Modes

### Desktop Development Mode (recommended)

```bash
npm run dev:desktop
```

Starts backend, frontend, and Electron together.

### Test + Validation Mode

```bash
npm run test:full
```

Starts the app stack, waits for readiness, and runs smoke tests.

### Manual Health Check (services already running)

```bash
npm run check:startup
```

### Manual Smoke Test (services already running)

```bash
npm run test
```

## Build Commands

```bash
# Build frontend
npm run build:frontend

# Package app folder
npm run pack

# Build Windows installer
npm run dist
```

## Data and Runtime Paths

- Development DB path: `data/garden.db`
- Backend health endpoint: `http://localhost:5000/api/health`
- Frontend dev URL: `http://localhost:3000`

## CSV Import Options

### In-app import

Use Dashboard -> Import CSV from Almanac.

### Optional Python transform

```bash
python python/transform_csv.py path/to/plant-list.csv -o data/transformed.csv
```

## Tracking Export Capabilities

Tracking page supports:

- Filtered table views
- Filtered PDF export
- Filtered CSV export

Filters:

- Plant
- Planting #
- Month
- Day
- Date Scope

PDF behavior for print sheets (Plantings tab):

- Germinated and Planted show `[     ]` when value is 0
- Otherwise they show the value

## Troubleshooting

### `npm run dev:desktop` exits with code 1

1. Run `npm install` from root.
2. Confirm ports are free:
   - Frontend: 3000
   - Backend: 5000
3. Run `npm run test:full` to verify startup path.

### Frontend or backend fails health check

Check:

- `http://localhost:3000`
- `http://localhost:5000/api/health`

### `npm run test` fails

`npm run test` expects services already running.

Use one of:

- Start app first with `npm run dev:desktop`, then run `npm run test`
- Use `npm run test:full`

### Electron window does not appear

- Confirm frontend and backend are both healthy first.
- Review terminal output from `npm run dev:desktop`.

## Related Docs

- User guide: `docs/USER_GUIDE.md`
- Quick start: `docs/QUICKSTART.md`
- Project overview: `README.md`

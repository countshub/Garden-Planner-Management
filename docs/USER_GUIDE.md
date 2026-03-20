# Garden Planner Management - User Guide

This guide is for everyday use: start the app, do your planning, track progress, and print what you need.

## 1. Start The App

From the project root:

```bash
npm install
npm run dev:desktop
```

What happens:

- Backend API starts on port 5000
- Frontend starts on port 3000
- Desktop app window opens via Electron

If you only want to run tests and startup checks automatically:

```bash
npm run test:full
```

## 2. Main Navigation

- Dashboard: quick overview, import, and summary cards
- Plants: add and manage your plant list
- Succession Planning: generate repeated planting batches
- Tracking: update germination/planting counts and export filtered reports

## 3. Typical Workflow

1. Import data from Almanac CSV on Dashboard.
2. Confirm plants in Plants.
3. Create succession batches in Succession Planning.
4. Track outcomes in Tracking.
5. Export filtered PDF/CSV for field use.

## 4. Tracking Page: Filters + Export

Tracking includes filters that apply to both table view and export output.

Filters:

- Plant
- Planting # (succession number)
- Month
- Day
- Date Scope:
  - Any planned date
  - Sow indoors date
  - Sow outdoors date
  - Expected harvest date

### Example: Mid-March Lettuce, Succession #2

Set:

- Plant: lettuce
- Planting #: 2
- Month: 3
- Day: 15
- Date Scope: Any planned date

Then click:

- Export PDF for printable sheet
- Export CSV for spreadsheet use

### Printable PDF Behavior

On Plantings exports:

- Germinated and Planted show `[     ]` if value is 0
- Otherwise they show the actual number

This makes field printouts easy to fill by hand.

## 5. Updating Counts

In Tracking > Plantings:

- Edit Germinated and Planted directly in the table
- Changes save to database immediately
- Rates update in Germination Rates tab

## 6. Common Commands

From project root:

```bash
# Start desktop app
npm run dev:desktop

# Health check (services must already be running)
npm run check:startup

# Health + smoke tests (services must already be running)
npm run test

# Start services and run tests automatically
npm run test:full

# Build frontend
npm run build:frontend

# Build Windows installer
npm run dist
```

## 7. If Something Fails

### App does not start

- Run `npm install` again at project root
- Check if ports 3000 or 5000 are already in use

### `npm run test` fails quickly

`npm run test` expects services already running.

Use one of:

- Start app first, then run `npm run test`
- Run `npm run test:full` instead

### Frontend or backend not reachable

Check:

- http://localhost:3000
- http://localhost:5000/api/health

## 8. Data Location

Database file is stored under the project data directory during development.

- `data/garden.db`

Keep regular backups if this is your season source of truth.

/**
 * SQLite Database Manager
 * Handles database initialization and queries
 */

const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
  constructor(dbPath) {
    this.dbPath = dbPath;
    this.db = null;
    this.openPromise = null;
    this.initPromise = null;
  }

  open() {
    if (this.db) {
      return Promise.resolve();
    }

    if (this.openPromise) {
      return this.openPromise;
    }

    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });

    this.openPromise = new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          this.openPromise = null;
          this.db = null;
          reject(err);
        } else {
          console.log('✓ Connected to SQLite database');
          resolve();
        }
      });
    });

    return this.openPromise;
  }

  close() {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) reject(err);
          else {
            this.db = null;
            this.openPromise = null;
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }

  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, changes: this.changes });
        }
      });
    });
  }

  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows || []);
        }
      });
    });
  }

  async init() {
    if (!this.initPromise) {
      this.initPromise = (async () => {
        try {
          await this.open();
          await this.createTables();
          await this.run('PRAGMA foreign_keys = ON');
          console.log('✓ Database initialized');
        } catch (err) {
          console.error('✗ Database initialization failed:', err);
          this.initPromise = null;
          throw err;
        }
      })();
    }

    return this.initPromise;
  }

  async createTables() {
    // Plants table
    await this.run(`
      CREATE TABLE IF NOT EXISTS plants (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        variety TEXT,
        label TEXT,
        spacing TEXT,
        sow_indoors_start_month INTEGER,
        sow_indoors_start_day INTEGER,
        sow_indoors_end_month INTEGER,
        sow_indoors_end_day INTEGER,
        sow_outdoors_start_month INTEGER,
        sow_outdoors_start_day INTEGER,
        sow_outdoors_end_month INTEGER,
        sow_outdoors_end_day INTEGER,
        harvest_start_month INTEGER,
        harvest_start_day INTEGER,
        harvest_end_month INTEGER,
        harvest_end_day INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(name, variety, label)
      )
    `);

    // Plantings table (for each planting of a plant)
    await this.run(`
      CREATE TABLE IF NOT EXISTS plantings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plant_id INTEGER NOT NULL,
        planting_number INTEGER DEFAULT 1,
        quantity_to_start INTEGER DEFAULT 0,
        quantity_germinated INTEGER DEFAULT 0,
        quantity_planted INTEGER DEFAULT 0,
        sow_indoors_planned_month INTEGER,
        sow_indoors_planned_day INTEGER,
        sow_outdoors_planned_month INTEGER,
        sow_outdoors_planned_day INTEGER,
        expected_harvest_month INTEGER,
        expected_harvest_day INTEGER,
        actual_sow_date DATE,
        actual_plant_date DATE,
        actual_harvest_date DATE,
        notes TEXT,
        completed BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
      )
    `);

    // Succession planting table
    await this.run(`
      CREATE TABLE IF NOT EXISTS succession_plans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plant_id INTEGER NOT NULL,
        planting_dates TEXT NOT NULL,
        interval_days INTEGER,
        num_plantings INTEGER,
        notes TEXT,
        active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
      )
    `);

    // Sustainability tracking table
    await this.run(`
      CREATE TABLE IF NOT EXISTS sustainability (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        planting_id INTEGER NOT NULL,
        germination_rate REAL,
        survival_rate REAL,
        yield_actual REAL,
        yield_expected REAL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (planting_id) REFERENCES plantings(id) ON DELETE CASCADE
      )
    `);

    await this.ensureColumn('plants', 'updated_at', 'DATETIME DEFAULT CURRENT_TIMESTAMP');
  }

  async ensureColumn(tableName, columnName, definition) {
    const columns = await this.all(`PRAGMA table_info(${tableName})`);
    const exists = columns.some((column) => column.name === columnName);

    if (!exists) {
      await this.run(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
    }
  }
}

module.exports = Database;

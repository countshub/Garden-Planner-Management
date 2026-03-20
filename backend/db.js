const Database = require('./database');
const { getDatabasePath } = require('./paths');

const db = new Database(getDatabasePath());

module.exports = db;

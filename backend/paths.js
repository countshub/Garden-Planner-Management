const fs = require('fs');
const path = require('path');

function getProjectRoot() {
  return path.resolve(__dirname, '..');
}

function getDataDirectory() {
  const configuredPath = process.env.APP_DATA_DIR;
  const dataDir = configuredPath
    ? path.resolve(configuredPath)
    : path.join(getProjectRoot(), 'data');

  fs.mkdirSync(dataDir, { recursive: true });
  return dataDir;
}

function getDatabasePath() {
  return path.join(getDataDirectory(), 'garden.db');
}

function getFrontendBuildPath() {
  return process.env.FRONTEND_BUILD_DIR
    ? path.resolve(process.env.FRONTEND_BUILD_DIR)
    : path.join(getProjectRoot(), 'frontend', 'build');
}

module.exports = {
  getProjectRoot,
  getDataDirectory,
  getDatabasePath,
  getFrontendBuildPath,
};

/**
 * Garden Planner Management API Server
 * Express.js backend for managing garden plantings, tracking, and planning
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const db = require('./db');
const { getDataDirectory, getFrontendBuildPath } = require('./paths');

const app = express();
const PORT = process.env.PORT || 5000;
const frontendBuildPath = getFrontendBuildPath();
const frontendIndexPath = path.join(frontendBuildPath, 'index.html');
const hasFrontendBuild = fs.existsSync(frontendIndexPath);

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Routes
const plantsRouter = require('./routes/plants');
const plantingsRouter = require('./routes/plantings');
const trackerRouter = require('./routes/tracker');
const successionsRouter = require('./routes/successions');
const exportRouter = require('./routes/export');
const importRouter = require('./routes/import');

app.use('/api/plants', plantsRouter);
app.use('/api/plantings', plantingsRouter);
app.use('/api/tracker', trackerRouter);
app.use('/api/successions', successionsRouter);
app.use('/api/export', exportRouter);
app.use('/api/import', importRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    dataDirectory: getDataDirectory(),
  });
});

// Static files for frontend (only when a production build exists)
if (hasFrontendBuild) {
  app.use(express.static(frontendBuildPath));

  // Serve React app for unmatched routes in production/packaged mode
  app.get('*', (req, res) => {
    res.sendFile(frontendIndexPath);
  });
} else {
  // In development, frontend usually runs on :3000, so avoid noisy ENOENT errors.
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API route not found' });
    }

    return res.status(404).json({
      error: 'Frontend build not found',
      message: 'Use the React dev server on http://localhost:3000 or run npm run build --prefix frontend',
    });
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
async function startServer() {
  await db.init();

  app.listen(PORT, () => {
    console.log(`🌱 Garden Planner API running on http://localhost:${PORT}`);
    console.log(`📊 React dashboard available at http://localhost:${PORT}`);
    console.log(`💾 Garden data stored in ${getDataDirectory()}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

module.exports = app;

/**
 * Plants API Routes
 * Endpoints for managing plant reference data
 */

const express = require('express');
const router = express.Router();
const db = require('../db');

/**
 * GET /api/plants
 * Retrieve all plants with optional filtering
 */
router.get('/', async (req, res) => {
  try {
    const { month, sortBy } = req.query;
    let sql = 'SELECT * FROM plants ORDER BY name ASC';
    const params = [];

    // Optional: Filter by current sowing/planting month
    if (month) {
      const monthNum = parseInt(month);
      sql = `
        SELECT * FROM plants 
        WHERE 
          (sow_indoors_start_month <= ? AND sow_indoors_end_month >= ?) OR
          (sow_outdoors_start_month <= ? AND sow_outdoors_end_month >= ?)
        ORDER BY name ASC
      `;
      params.push(monthNum, monthNum, monthNum, monthNum);
    }

    const plants = await db.all(sql, params);
    res.json(plants);
  } catch (err) {
    console.error('Error fetching plants:', err);
    res.status(500).json({ error: 'Failed to fetch plants' });
  }
});

/**
 * GET /api/plants/:id
 * Retrieve a single plant by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const plant = await db.get('SELECT * FROM plants WHERE id = ?', [req.params.id]);
    
    if (!plant) {
      return res.status(404).json({ error: 'Plant not found' });
    }

    // Get associated plantings
    const plantings = await db.all(
      'SELECT * FROM plantings WHERE plant_id = ? ORDER BY planting_number ASC',
      [req.params.id]
    );

    res.json({ ...plant, plantings });
  } catch (err) {
    console.error('Error fetching plant:', err);
    res.status(500).json({ error: 'Failed to fetch plant' });
  }
});

/**
 * POST /api/plants
 * Create a new plant record
 */
router.post('/', async (req, res) => {
  try {
    const {
      name, variety, label, spacing,
      sow_indoors_start_month, sow_indoors_start_day, sow_indoors_end_month, sow_indoors_end_day,
      sow_outdoors_start_month, sow_outdoors_start_day, sow_outdoors_end_month, sow_outdoors_end_day,
      harvest_start_month, harvest_start_day, harvest_end_month, harvest_end_day
    } = req.body;

    const result = await db.run(
      `
      INSERT INTO plants (
        name, variety, label, spacing,
        sow_indoors_start_month, sow_indoors_start_day, sow_indoors_end_month, sow_indoors_end_day,
        sow_outdoors_start_month, sow_outdoors_start_day, sow_outdoors_end_month, sow_outdoors_end_day,
        harvest_start_month, harvest_start_day, harvest_end_month, harvest_end_day
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        name, variety, label, spacing,
        sow_indoors_start_month, sow_indoors_start_day, sow_indoors_end_month, sow_indoors_end_day,
        sow_outdoors_start_month, sow_outdoors_start_day, sow_outdoors_end_month, sow_outdoors_end_day,
        harvest_start_month, harvest_start_day, harvest_end_month, harvest_end_day
      ]
    );

    res.json({ id: result.id, ...req.body });
  } catch (err) {
    console.error('Error creating plant:', err);
    if (err.message.includes('UNIQUE constraint failed')) {
      res.status(409).json({ error: 'Plant already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create plant' });
    }
  }
});

/**
 * PUT /api/plants/:id
 * Update a plant record
 */
router.put('/:id', async (req, res) => {
  try {
    const updates = req.body;
    const fields = Object.keys(updates).map(f => `${f} = ?`).join(', ');
    const values = Object.values(updates);

    await db.run(
      `UPDATE plants SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [...values, req.params.id]
    );

    res.json({ id: req.params.id, ...updates });
  } catch (err) {
    console.error('Error updating plant:', err);
    res.status(500).json({ error: 'Failed to update plant' });
  }
});

/**
 * DELETE /api/plants/:id
 * Delete a plant record
 */
router.delete('/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM plants WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting plant:', err);
    res.status(500).json({ error: 'Failed to delete plant' });
  }
});

module.exports = router;

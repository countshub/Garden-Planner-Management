/**
 * Plantings API Routes
 * Endpoints for tracking individual plantings and their progress
 */

const express = require('express');
const router = express.Router();
const db = require('../db');

/**
 * GET /api/plantings
 * Get all plantings with optional filtering
 */
router.get('/', async (req, res) => {
  try {
    const { plant_id, completed } = req.query;
    let sql = 'SELECT p.*, pl.name, pl.variety FROM plantings p JOIN plants pl ON p.plant_id = pl.id';
    const params = [];

    if (plant_id) {
      sql += ' WHERE p.plant_id = ?';
      params.push(plant_id);
    }

    if (completed !== undefined) {
      sql += plant_id ? ' AND' : ' WHERE';
      sql += ` p.completed = ?`;
      params.push(completed === 'true' ? 1 : 0);
    }

    sql += ' ORDER BY p.created_at DESC';

    const plantings = await db.all(sql, params);
    res.json(plantings);
  } catch (err) {
    console.error('Error fetching plantings:', err);
    res.status(500).json({ error: 'Failed to fetch plantings' });
  }
});

/**
 * GET /api/plantings/:id
 * Get a single planting by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const planting = await db.get(
      'SELECT p.*, pl.name, pl.variety FROM plantings p JOIN plants pl ON p.plant_id = pl.id WHERE p.id = ?',
      [req.params.id]
    );

    if (!planting) {
      return res.status(404).json({ error: 'Planting not found' });
    }

    res.json(planting);
  } catch (err) {
    console.error('Error fetching planting:', err);
    res.status(500).json({ error: 'Failed to fetch planting' });
  }
});

/**
 * POST /api/plantings
 * Create a new planting record
 */
router.post('/', async (req, res) => {
  try {
    const {
      plant_id, planting_number, quantity_to_start,
      sow_indoors_planned_month, sow_indoors_planned_day,
      sow_outdoors_planned_month, sow_outdoors_planned_day,
      expected_harvest_month, expected_harvest_day,
      notes
    } = req.body;

    const result = await db.run(
      `INSERT INTO plantings (
        plant_id, planting_number, quantity_to_start,
        sow_indoors_planned_month, sow_indoors_planned_day,
        sow_outdoors_planned_month, sow_outdoors_planned_day,
        expected_harvest_month, expected_harvest_day,
        notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        plant_id, planting_number || 1, quantity_to_start || 0,
        sow_indoors_planned_month, sow_indoors_planned_day,
        sow_outdoors_planned_month, sow_outdoors_planned_day,
        expected_harvest_month, expected_harvest_day,
        notes
      ]
    );

    res.json({ id: result.id, ...req.body });
  } catch (err) {
    console.error('Error creating planting:', err);
    res.status(500).json({ error: 'Failed to create planting' });
  }
});

/**
 * PUT /api/plantings/:id
 * Update a planting record (tracking counts)
 */
router.put('/:id', async (req, res) => {
  try {
    const allowedFields = [
      'quantity_to_start',
      'quantity_germinated',
      'quantity_planted',
      'sow_indoors_planned_month',
      'sow_indoors_planned_day',
      'sow_outdoors_planned_month',
      'sow_outdoors_planned_day',
      'expected_harvest_month',
      'expected_harvest_day',
      'actual_sow_date',
      'actual_plant_date',
      'actual_harvest_date',
      'notes',
      'completed'
    ];

    const entries = Object.entries(req.body).filter(([key, value]) => allowedFields.includes(key) && value !== undefined);

    if (!entries.length) {
      return res.status(400).json({ error: 'No valid planting fields were provided.' });
    }

    const fields = entries.map(([key]) => `${key} = ?`);
    const values = entries.map(([key, value]) => (key === 'completed' ? (value ? 1 : 0) : value));

    await db.run(
      `UPDATE plantings SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [...values, req.params.id]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Error updating planting:', err);
    res.status(500).json({ error: 'Failed to update planting' });
  }
});

/**
 * DELETE /api/plantings/:id
 * Delete a planting record
 */
router.delete('/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM plantings WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting planting:', err);
    res.status(500).json({ error: 'Failed to delete planting' });
  }
});

module.exports = router;

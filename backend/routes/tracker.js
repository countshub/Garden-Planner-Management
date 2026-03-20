/**
 * Tracker API Routes
 * Endpoints for tracking germination, planting, and harvest data
 */

const express = require('express');
const router = express.Router();
const db = require('../db');

/**
 * GET /api/tracker/summary
 * Get summary of tracking data
 */
router.get('/summary', async (req, res) => {
  try {
    const summary = await db.get(`
      SELECT 
        COUNT(*) as total_plantings,
        SUM(quantity_to_start) as total_started,
        SUM(quantity_germinated) as total_germinated,
        SUM(quantity_planted) as total_planted,
        SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) as completed_plantings
      FROM plantings
    `);

    res.json(summary);
  } catch (err) {
    console.error('Error fetching tracker summary:', err);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

/**
 * GET /api/tracker/germination-rates
 * Calculate germination rates by plant
 */
router.get('/germination-rates', async (req, res) => {
  try {
    const rates = await db.all(`
      SELECT 
        p.name,
        p.variety,
        COUNT(*) as num_plantings,
        SUM(pl.quantity_to_start) as started,
        SUM(pl.quantity_germinated) as germinated,
        ROUND(100.0 * SUM(pl.quantity_germinated) / NULLIF(SUM(pl.quantity_to_start), 0), 1) as germination_rate
      FROM plantings pl
      JOIN plants p ON pl.plant_id = p.id
      WHERE pl.quantity_to_start > 0
      GROUP BY p.id
      ORDER BY p.name ASC
    `);

    res.json(rates);
  } catch (err) {
    console.error('Error calculating germination rates:', err);
    res.status(500).json({ error: 'Failed to calculate rates' });
  }
});

/**
 * GET /api/tracker/upcoming
 * Get upcoming tasks (sowings/plantings and harvests)
 */
router.get('/upcoming', async (req, res) => {
  try {
    const month = new Date().getMonth() + 1;

    const upcoming = await db.all(`
      SELECT 
        'Sow Indoors' as task_type,
        p.name,
        p.variety,
        pl.planting_number,
        pl.sow_indoors_planned_month,
        pl.sow_indoors_planned_day,
        pl.quantity_to_start
      FROM plantings pl
      JOIN plants p ON pl.plant_id = p.id
      WHERE pl.sow_indoors_planned_month = ? AND pl.completed = 0 AND pl.actual_sow_date IS NULL
      
      UNION ALL
      
      SELECT 
        'Sow/Plant Outdoors' as task_type,
        p.name,
        p.variety,
        pl.planting_number,
        pl.sow_outdoors_planned_month,
        pl.sow_outdoors_planned_day,
        pl.quantity_to_start
      FROM plantings pl
      JOIN plants p ON pl.plant_id = p.id
      WHERE pl.sow_outdoors_planned_month = ? AND pl.completed = 0 AND pl.actual_plant_date IS NULL
      
      ORDER BY sow_indoors_planned_day ASC, sow_outdoors_planned_day ASC
    `, [month, month]);

    res.json(upcoming);
  } catch (err) {
    console.error('Error fetching upcoming tasks:', err);
    res.status(500).json({ error: 'Failed to fetch upcoming tasks' });
  }
});

/**
 * POST /api/tracker/record-germination
 * Record germination data for a planting
 */
router.post('/record-germination', async (req, res) => {
  try {
    const { planting_id, quantity_germinated } = req.body;

    await db.run(
      `UPDATE plantings SET quantity_germinated = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [quantity_germinated, planting_id]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Error recording germination:', err);
    res.status(500).json({ error: 'Failed to record germination' });
  }
});

/**
 * POST /api/tracker/record-planting
 * Record planting/transplant data
 */
router.post('/record-planting', async (req, res) => {
  try {
    const { planting_id, quantity_planted, actual_plant_date } = req.body;

    await db.run(
      `UPDATE plantings SET quantity_planted = ?, actual_plant_date = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [quantity_planted, actual_plant_date, planting_id]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Error recording planting:', err);
    res.status(500).json({ error: 'Failed to record planting' });
  }
});

/**
 * POST /api/tracker/record-harvest
 * Record harvest data
 */
router.post('/record-harvest', async (req, res) => {
  try {
    const { planting_id, actual_harvest_date, completed } = req.body;

    await db.run(
      `UPDATE plantings SET actual_harvest_date = ?, completed = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [actual_harvest_date, completed ? 1 : 0, planting_id]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Error recording harvest:', err);
    res.status(500).json({ error: 'Failed to record harvest' });
  }
});

module.exports = router;

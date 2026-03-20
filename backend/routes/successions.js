/**
 * Successsion Planting API Routes
 * Endpoints for planning and managing succession plantings
 */

const express = require('express');
const router = express.Router();
const db = require('../db');

/**
 * POST /api/successions/generate
 * Generate succession plantings based on intervals and plant dates
 */
router.post('/generate', async (req, res) => {
  try {
    const { plant_id, num_plantings, interval_days, start_month, start_day, notes } = req.body;

    // Get plant info
    const plant = await db.get('SELECT * FROM plants WHERE id = ?', [plant_id]);
    if (!plant) {
      return res.status(404).json({ error: 'Plant not found' });
    }

    const currentMax = await db.get(
      'SELECT COALESCE(MAX(planting_number), 0) AS planting_number FROM plantings WHERE plant_id = ?',
      [plant_id]
    );
    const startingPlantingNumber = currentMax?.planting_number ?? 0;

    const plantings = [];
    const planting_dates = [];

    // Generate plantings at specified intervals
    for (let i = 1; i <= num_plantings; i++) {
      const offset = (i - 1) * interval_days;
      let month = start_month;
      let day = start_day + offset;

      // Simple month overflow handling
      while (day > 28) {  // Conservative: use 28 as max days
        day -= 28;
        month++;
        if (month > 12) month = 1;
      }

      planting_dates.push({ month, day });

      const plantingNumber = startingPlantingNumber + i;

      const result = await db.run(
        `INSERT INTO plantings (
          plant_id, planting_number, quantity_to_start,
          sow_outdoors_planned_month, sow_outdoors_planned_day,
          notes
        ) VALUES (?, ?, 0, ?, ?, ?)`,
        [plant_id, plantingNumber, month, day, notes || `Succession planting ${plantingNumber}`]
      );

      plantings.push({
        id: result.id,
        planting_number: plantingNumber,
        month,
        day,
        planned_date: `${month}/${day}`
      });
    }

    // Record succession plan
    await db.run(
      `INSERT INTO succession_plans (plant_id, planting_dates, interval_days, num_plantings, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [plant_id, JSON.stringify(planting_dates), interval_days, num_plantings, notes]
    );

    res.json({
      success: true,
      plant_name: plant.name,
      plantings
    });
  } catch (err) {
    console.error('Error generating successions:', err);
    res.status(500).json({ error: 'Failed to generate successions' });
  }
});

/**
 * GET /api/successions/:plant_id
 * Get succession plans for a plant
 */
router.get('/:plant_id', async (req, res) => {
  try {
    const plans = await db.all(
      'SELECT * FROM succession_plans WHERE plant_id = ? ORDER BY created_at DESC',
      [req.params.plant_id]
    );

    res.json(plans);
  } catch (err) {
    console.error('Error fetching succession plans:', err);
    res.status(500).json({ error: 'Failed to fetch plans' });
  }
});

/**
 * DELETE /api/successions/:id
 * Delete a succession plan
 */
router.delete('/:id', async (req, res) => {
  try {
    // Get the succession plan to find associated plantings
    const plan = await db.get('SELECT * FROM succession_plans WHERE id = ?', [req.params.id]);
    
    if (!plan) {
      return res.status(404).json({ error: 'Plan not found' });
    }

    // Delete associated plantings
    const planting_dates = JSON.parse(plan.planting_dates);
    // Note: In a real app, you'd want to mark these as deleted rather than actually deleting
    // But for now, just delete the succession plan record
    
    await db.run('DELETE FROM succession_plans WHERE id = ?', [req.params.id]);
    
    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting succession plan:', err);
    res.status(500).json({ error: 'Failed to delete plan' });
  }
});

/**
 * POST /api/successions/duplicate-planting
 * Duplicate an existing planting to create another succession
 */
router.post('/duplicate-planting', async (req, res) => {
  try {
    const { planting_id, shift_months = 1, shift_days = 0 } = req.body;

    // Get the original planting
    const original = await db.get('SELECT * FROM plantings WHERE id = ?', [planting_id]);
    if (!original) {
      return res.status(404).json({ error: 'Planting not found' });
    }

    // Create new planting with shifted dates
    let newSowMonth = original.sow_outdoors_planned_month + shift_months;
    let newSowDay = original.sow_outdoors_planned_day + shift_days;
    let newHarvestMonth = original.expected_harvest_month + shift_months;
    let newHarvestDay = original.expected_harvest_day + shift_days;

    const currentMax = await db.get(
      'SELECT COALESCE(MAX(planting_number), 0) AS planting_number FROM plantings WHERE plant_id = ?',
      [original.plant_id]
    );
    const nextPlantingNumber = (currentMax?.planting_number ?? 0) + 1;

    // Handle month wrapping
    while (newSowMonth > 12) newSowMonth -= 12;
    while (newHarvestMonth > 12) newHarvestMonth -= 12;
    while (newSowDay > 28) {
      newSowDay -= 28;
      newSowMonth++;
      if (newSowMonth > 12) newSowMonth = 1;
    }

    const result = await db.run(
      `INSERT INTO plantings (
        plant_id, planting_number, quantity_to_start,
        sow_indoors_planned_month, sow_indoors_planned_day,
        sow_outdoors_planned_month, sow_outdoors_planned_day,
        expected_harvest_month, expected_harvest_day,
        notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        original.plant_id,
        nextPlantingNumber,
        original.quantity_to_start,
        original.sow_indoors_planned_month,
        original.sow_indoors_planned_day,
        newSowMonth,
        newSowDay,
        newHarvestMonth,
        newHarvestDay,
        `${original.notes} (succession)`
      ]
    );

    res.json({
      success: true,
      new_planting_id: result.id,
      planting_number: nextPlantingNumber
    });
  } catch (err) {
    console.error('Error duplicating planting:', err);
    res.status(500).json({ error: 'Failed to duplicate planting' });
  }
});

module.exports = router;

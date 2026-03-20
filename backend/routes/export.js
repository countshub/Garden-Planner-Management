/**
 * Export API Routes
 * Endpoints for exporting data to CSV, Google Sheets, and field-ready formats
 */

const express = require('express');
const router = express.Router();
const db = require('../db');

/**
 * GET /api/export/csv
 * Export all plantings to CSV format
 */
router.get('/csv', async (req, res) => {
  try {
    const plantings = await db.all(`
      SELECT 
        p.name,
        p.variety,
        p.label,
        p.spacing,
        pl.planting_number,
        pl.quantity_to_start,
        pl.quantity_germinated,
        pl.quantity_planted,
        pl.sow_indoors_planned_month,
        pl.sow_indoors_planned_day,
        pl.sow_outdoors_planned_month,
        pl.sow_outdoors_planned_day,
        pl.expected_harvest_month,
        pl.expected_harvest_day,
        pl.actual_sow_date,
        pl.actual_plant_date,
        pl.actual_harvest_date,
        pl.notes,
        pl.completed
      FROM plantings pl
      JOIN plants p ON pl.plant_id = p.id
      ORDER BY p.name, pl.planting_number
    `);

    // Convert to CSV
    const headers = [
      'Plant Name', 'Variety', 'Label', 'Spacing', 'Planting #',
      'Qty to Start', 'Qty Germinated', 'Qty Planted',
      'Sow Indoor Start Mon', 'Sow Indoor Start Day',
      'Sow/Plant Outdoor Start Mon', 'Sow/Plant Outdoor Start Day',
      'Expected Harvest Mon', 'Expected Harvest Day',
      'Actual Sow Date', 'Actual Plant Date', 'Actual Harvest Date',
      'Notes', 'Completed'
    ];

    let csv = headers.join(',') + '\n';

    for (const row of plantings) {
      const values = [
        escape(row.name), escape(row.variety), escape(row.label), escape(row.spacing || ''),
        row.planting_number,
        row.quantity_to_start, row.quantity_germinated, row.quantity_planted,
        row.sow_indoors_planned_month || '', row.sow_indoors_planned_day || '',
        row.sow_outdoors_planned_month || '', row.sow_outdoors_planned_day || '',
        row.expected_harvest_month || '', row.expected_harvest_day || '',
        row.actual_sow_date || '', row.actual_plant_date || '', row.actual_harvest_date || '',
        escape(row.notes || ''),
        row.completed ? 'Yes' : 'No'
      ];
      csv += values.join(',') + '\n';
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="garden-planner.csv"');
    res.send(csv);
  } catch (err) {
    console.error('Error exporting CSV:', err);
    res.status(500).json({ error: 'Failed to export CSV' });
  }
});

/**
 * GET /api/export/field-tracker
 * Export field-ready format for printing/tablet use
 * Simplified columns for field tracking
 */
router.get('/field-tracker', async (req, res) => {
  try {
    // Get this month's plantings grouped by task
    const month = new Date().getMonth() + 1;

    const plantings = await db.all(`
      SELECT 
        'Sow Indoors' as task,
        p.name,
        p.variety,
        pl.planting_number,
        pl.quantity_to_start as scheduled_qty,
        pl.quantity_germinated as actual_qty,
        pl.sow_indoors_planned_month,
        pl.sow_indoors_planned_day,
        '' as notes
      FROM plantings pl
      JOIN plants p ON pl.plant_id = p.id
      WHERE pl.sow_indoors_planned_month = ?
      
      UNION ALL
      
      SELECT 
        'Sow/Plant Outdoors' as task,
        p.name,
        p.variety,
        pl.planting_number,
        pl.quantity_to_start as scheduled_qty,
        pl.quantity_planted as actual_qty,
        pl.sow_outdoors_planned_month,
        pl.sow_outdoors_planned_day,
        '' as notes
      FROM plantings pl
      JOIN plants p ON pl.plant_id = p.id
      WHERE pl.sow_outdoors_planned_month = ?
      
      UNION ALL
      
      SELECT 
        'Harvest' as task,
        p.name,
        p.variety,
        pl.planting_number,
        pl.quantity_planted as scheduled_qty,
        '' as actual_qty,
        pl.expected_harvest_month,
        pl.expected_harvest_day,
        '' as notes
      FROM plantings pl
      JOIN plants p ON pl.plant_id = p.id
      WHERE pl.expected_harvest_month = ?
      
      ORDER BY task, sow_indoors_planned_month, sow_indoors_planned_day
    `, [month, month, month]);

    // Format for field use
    const csv = createFieldTrackerCSV(plantings);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="field-tracker.csv"');
    res.send(csv);
  } catch (err) {
    console.error('Error exporting field tracker:', err);
    res.status(500).json({ error: 'Failed to export field tracker' });
  }
});

/**
 * GET /api/export/google-sheets-template
 * Export template data for Google Sheets import
 */
router.get('/google-sheets-template', async (req, res) => {
  try {
    const plantings = await db.all(`
      SELECT 
        p.name,
        p.variety,
        p.label,
        pl.planting_number as 'Planting #',
        pl.quantity_to_start as 'To Start',
        pl.quantity_germinated as 'Germinated',
        pl.quantity_planted as 'Planted',
        pl.sow_outdoors_planned_month || '/' || pl.sow_outdoors_planned_day as 'Sow/Plant Date',
        pl.expected_harvest_month || '/' || pl.expected_harvest_day as 'Expected Harvest',
        pl.notes as 'Notes'
      FROM plantings pl
      JOIN plants p ON pl.plant_id = p.id
      ORDER BY p.name, pl.planting_number
    `);

    const headers = [
      'Plant', 'Variety', 'Label', 'Planting #', 'To Start', 'Germinated', 'Planted',
      'Sow/Plant Date', 'Expected Harvest', 'Notes'
    ];

    let csv = headers.join('\t') + '\n';  // Tab-separated for better Google Sheets compatibility

    for (const row of plantings) {
      const values = [
        row.name, row.variety, row.label, row['Planting #'],
        row['To Start'], row['Germinated'], row['Planted'],
        row['Sow/Plant Date'], row['Expected Harvest'],
        row['Notes'] || ''
      ];
      csv += values.join('\t') + '\n';
    }

    res.setHeader('Content-Type', 'text/plaintext; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="garden-sheet-data.txt"');
    res.send(csv);
  } catch (err) {
    console.error('Error exporting Google Sheets template:', err);
    res.status(500).json({ error: 'Failed to export template' });
  }
});

/**
 * Helper function to create field tracker CSV
 */
function createFieldTrackerCSV(plantings) {
  const headers = ['Task', 'Plant', 'Variety', '#', 'Planned Qty', 'Actual Qty', 'Notes'];
  let csv = headers.join(',') + '\n';

  for (const row of plantings) {
    const values = [
      row.task,
      escape(row.name),
      escape(row.variety),
      row.planting_number,
      row.scheduled_qty || '',
      row.actual_qty || '',
      escape(row.notes || '')
    ];
    csv += values.join(',') + '\n';
  }

  return csv;
}

/**
 * Helper function to escape CSV values
 */
function escape(str) {
  if (!str) return '';
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

module.exports = router;

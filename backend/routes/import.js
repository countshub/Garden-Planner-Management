const express = require('express');
const multer = require('multer');
const csvParser = require('csv-parser');
const { Readable } = require('stream');
const db = require('../db');
const { parseDateRange } = require('../utils/dateRangeParser');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/almanac', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please attach a CSV file.' });
  }

  const replaceExisting = String(req.body.replaceExisting ?? 'true') !== 'false';

  try {
    const rows = await parseCsvBuffer(req.file.buffer);
    const plantRows = rows.filter((row) => (row['Plant Name'] || '').trim());

    if (!plantRows.length) {
      return res.status(400).json({ error: 'The CSV file did not contain any plant rows.' });
    }

    const summary = await importAlmanacRows(plantRows, { replaceExisting });
    return res.json(summary);
  } catch (error) {
    console.error('Error importing Almanac CSV:', error);
    return res.status(500).json({
      error: 'Failed to import CSV file.',
      details: error.message,
    });
  }
});

async function parseCsvBuffer(buffer) {
  const rows = [];

  return new Promise((resolve, reject) => {
    Readable.from([buffer])
      .pipe(csvParser())
      .on('data', (row) => rows.push(row))
      .on('end', () => resolve(rows))
      .on('error', reject);
  });
}

async function importAlmanacRows(rows, { replaceExisting }) {
  const plantIds = new Map();
  const plantingNumbers = new Map();
  let createdPlants = 0;
  let createdPlantings = 0;

  await db.run('BEGIN TRANSACTION');

  try {
    if (replaceExisting) {
      await db.run('DELETE FROM sustainability');
      await db.run('DELETE FROM succession_plans');
      await db.run('DELETE FROM plantings');
      await db.run('DELETE FROM plants');
    }

    for (const row of rows) {
      const normalized = normalizeRow(row);
      if (!normalized.name) {
        continue;
      }

      const plantKey = `${normalized.name}::${normalized.variety}::${normalized.label}`;
      let plantId = plantIds.get(plantKey);

      if (!plantId) {
        const lookup = await db.get(
          'SELECT id FROM plants WHERE name = ? AND variety = ? AND label = ?',
          [normalized.name, normalized.variety, normalized.label]
        );

        if (lookup) {
          plantId = lookup.id;
          await db.run(
            `UPDATE plants
             SET spacing = ?,
                 sow_indoors_start_month = ?, sow_indoors_start_day = ?, sow_indoors_end_month = ?, sow_indoors_end_day = ?,
                 sow_outdoors_start_month = ?, sow_outdoors_start_day = ?, sow_outdoors_end_month = ?, sow_outdoors_end_day = ?,
                 harvest_start_month = ?, harvest_start_day = ?, harvest_end_month = ?, harvest_end_day = ?,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [
              normalized.spacing,
              normalized.sowIndoors?.start_month ?? null,
              normalized.sowIndoors?.start_day ?? null,
              normalized.sowIndoors?.end_month ?? null,
              normalized.sowIndoors?.end_day ?? null,
              normalized.sowOutdoors?.start_month ?? null,
              normalized.sowOutdoors?.start_day ?? null,
              normalized.sowOutdoors?.end_month ?? null,
              normalized.sowOutdoors?.end_day ?? null,
              normalized.harvest?.start_month ?? null,
              normalized.harvest?.start_day ?? null,
              normalized.harvest?.end_month ?? null,
              normalized.harvest?.end_day ?? null,
              plantId,
            ]
          );
        } else {
          const result = await db.run(
            `INSERT INTO plants (
              name, variety, label, spacing,
              sow_indoors_start_month, sow_indoors_start_day, sow_indoors_end_month, sow_indoors_end_day,
              sow_outdoors_start_month, sow_outdoors_start_day, sow_outdoors_end_month, sow_outdoors_end_day,
              harvest_start_month, harvest_start_day, harvest_end_month, harvest_end_day
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              normalized.name,
              normalized.variety,
              normalized.label,
              normalized.spacing,
              normalized.sowIndoors?.start_month ?? null,
              normalized.sowIndoors?.start_day ?? null,
              normalized.sowIndoors?.end_month ?? null,
              normalized.sowIndoors?.end_day ?? null,
              normalized.sowOutdoors?.start_month ?? null,
              normalized.sowOutdoors?.start_day ?? null,
              normalized.sowOutdoors?.end_month ?? null,
              normalized.sowOutdoors?.end_day ?? null,
              normalized.harvest?.start_month ?? null,
              normalized.harvest?.start_day ?? null,
              normalized.harvest?.end_month ?? null,
              normalized.harvest?.end_day ?? null,
            ]
          );
          plantId = result.id;
          createdPlants += 1;
        }

        plantIds.set(plantKey, plantId);
      }

      if (!plantingNumbers.has(plantId)) {
        const currentMax = await db.get(
          'SELECT COALESCE(MAX(planting_number), 0) AS planting_number FROM plantings WHERE plant_id = ?',
          [plantId]
        );
        plantingNumbers.set(plantId, currentMax?.planting_number ?? 0);
      }

      const nextPlantingNumber = plantingNumbers.get(plantId) + 1;
      plantingNumbers.set(plantId, nextPlantingNumber);

      await db.run(
        `INSERT INTO plantings (
          plant_id, planting_number, quantity_to_start,
          sow_indoors_planned_month, sow_indoors_planned_day,
          sow_outdoors_planned_month, sow_outdoors_planned_day,
          expected_harvest_month, expected_harvest_day,
          notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          plantId,
          nextPlantingNumber,
          normalized.quantity,
          normalized.sowIndoors?.start_month ?? null,
          normalized.sowIndoors?.start_day ?? null,
          normalized.sowOutdoors?.start_month ?? null,
          normalized.sowOutdoors?.start_day ?? null,
          normalized.harvest?.start_month ?? null,
          normalized.harvest?.start_day ?? null,
          normalized.importNote,
        ]
      );

      createdPlantings += 1;
    }

    await db.run('COMMIT');

    return {
      success: true,
      replaceExisting,
      importedRows: rows.length,
      createdPlants,
      createdPlantings,
    };
  } catch (error) {
    await db.run('ROLLBACK');
    throw error;
  }
}

function normalizeRow(row) {
  const name = (row['Plant Name'] || '').trim();
  const rawVariety = (row['Variety Name'] || '').trim();
  const rawLabel = (row['Plant Label'] || '').trim();
  const variety = rawVariety && rawVariety !== '-' ? rawVariety : '-';
  const label = rawLabel || `${name}${variety !== '-' ? ` ${variety}` : ''}`.trim();

  return {
    name,
    variety,
    label,
    spacing: (row['Spacings'] || '').trim(),
    quantity: Number.parseInt(row.Quantity, 10) || 0,
    sowIndoors: parseDateRange(row['Sow Indoors'] || ''),
    sowOutdoors: parseDateRange(row['Sow/Plant Outdoors'] || ''),
    harvest: parseDateRange(row.Harvest || ''),
    importNote: 'Imported from Almanac Garden Planner CSV',
  };
}

module.exports = router;

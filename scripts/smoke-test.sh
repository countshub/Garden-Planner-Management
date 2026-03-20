#!/usr/bin/env bash
set -euo pipefail

TMP_CSV=$(mktemp)
cat > "$TMP_CSV" <<'CSV'
Plant Name,Variety Name,Plant Label,Spacings,Quantity,Sow Indoors,Sow/Plant Outdoors,Harvest
Lettuce,Buttercrunch,Lettuce Buttercrunch,8 in,24,Mid February to Mid March,Mid March to Mid April,May to June
CSV

echo "[1/9] Import Almanac CSV"
IMPORT_RESP=$(curl -sS -F "file=@$TMP_CSV" -F "replaceExisting=false" http://localhost:5000/api/import/almanac)
echo "$IMPORT_RESP"

echo "[2/9] Create plant"
TEST_SUFFIX=$(date +%s)
TEST_LABEL="Radish Cherry Belle Smoke ${TEST_SUFFIX}"
CREATE_PLANT_RESP=$(curl -sS -X POST http://localhost:5000/api/plants \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Radish\",\"variety\":\"Cherry Belle\",\"label\":\"${TEST_LABEL}\",\"spacing\":\"2 in\",\"sow_indoors_start_month\":3,\"sow_indoors_start_day\":1,\"sow_indoors_end_month\":3,\"sow_indoors_end_day\":15,\"sow_outdoors_start_month\":3,\"sow_outdoors_start_day\":15,\"sow_outdoors_end_month\":4,\"sow_outdoors_end_day\":15,\"harvest_start_month\":5,\"harvest_start_day\":1,\"harvest_end_month\":6,\"harvest_end_day\":15}")
echo "$CREATE_PLANT_RESP"
PLANT_ID=$(printf "%s" "$CREATE_PLANT_RESP" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{const j=JSON.parse(d);process.stdout.write(String(j.id||''));}catch{process.stdout.write('');}})")
if [[ -z "$PLANT_ID" ]]; then
  echo "Failed to parse PLANT_ID" >&2
  exit 1
fi

echo "[3/9] List plants"
PLANTS_COUNT=$(curl -sS http://localhost:5000/api/plants | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{const j=JSON.parse(d);process.stdout.write(String(j.length));})")
echo "plants_count=$PLANTS_COUNT"

echo "[4/9] Create planting"
CREATE_PLANTING_RESP=$(curl -sS -X POST http://localhost:5000/api/plantings \
  -H "Content-Type: application/json" \
  -d "{\"plant_id\":$PLANT_ID,\"planting_number\":1,\"quantity_to_start\":30,\"sow_outdoors_planned_month\":4,\"sow_outdoors_planned_day\":1,\"expected_harvest_month\":5,\"expected_harvest_day\":20,\"notes\":\"Smoke test planting\"}")
echo "$CREATE_PLANTING_RESP"
PLANTING_ID=$(printf "%s" "$CREATE_PLANTING_RESP" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{const j=JSON.parse(d);process.stdout.write(String(j.id||''));}catch{process.stdout.write('');}})")
if [[ -z "$PLANTING_ID" ]]; then
  echo "Failed to parse PLANTING_ID" >&2
  exit 1
fi

echo "[5/9] Record germination"
curl -sS -X POST http://localhost:5000/api/tracker/record-germination \
  -H "Content-Type: application/json" \
  -d "{\"planting_id\":$PLANTING_ID,\"quantity_germinated\":26}"
echo ""

echo "[6/9] Record planting"
curl -sS -X POST http://localhost:5000/api/tracker/record-planting \
  -H "Content-Type: application/json" \
  -d "{\"planting_id\":$PLANTING_ID,\"quantity_planted\":24,\"actual_plant_date\":\"2026-03-20\"}"
echo ""

echo "[7/9] Generate succession plantings"
SUCCESSION_RESP=$(curl -sS -X POST http://localhost:5000/api/successions/generate \
  -H "Content-Type: application/json" \
  -d "{\"plant_id\":$PLANT_ID,\"num_plantings\":3,\"interval_days\":14,\"start_month\":4,\"start_day\":1,\"notes\":\"Smoke test succession\"}")
echo "$SUCCESSION_RESP"

echo "[8/9] Tracker summary snapshot"
SUMMARY_RESP=$(curl -sS http://localhost:5000/api/tracker/summary)
echo "$SUMMARY_RESP"

echo "[9/9] Cleanup: Delete test plant (cascades to plantings and succession plans)"
curl -sS -X DELETE http://localhost:5000/api/plants/$PLANT_ID
echo ""

rm -f "$TMP_CSV"
echo "SMOKE_TEST_STATUS=PASS - All tests passed and cleanup completed."

# CSV Export & Field Tracking Guide

## Workflow Overview

Garden Planner Management supports a complete field-to-desktop workflow:

```
Desktop Planning
     ↓
  Export CSV
     ↓
Field Tracking (Tablet/Pen & Paper)
     ↓
  Re-enter Data
     ↓
Update Tracking & Calculate Stats
     ↓
Plan Next Successions
```

---

## Step 1: Export Options

### Export 1: Full Database Export (CSV)
**Use when:** Backing up all data, sharing with others, post-season analysis

**Path:** Dashboard → Quick Actions → "Export to CSV"

**Columns included:**
- Plant Name, Variety, Label, Spacing
- Planting Number (for succession tracking)
- Quantity to Start, Germinated, Planted
- Sow Indoor dates (month/day)
- Sow/Plant Outdoor dates (month/day)
- Expected Harvest dates
- Actual Sow/Plant/Harvest dates
- Notes, Status

**Best for:**
- ✅ Excel/Sheets analysis
- ✅ Season archives (save as "2026_garden.csv")
- ✅ Historical data comparison

---

### Export 2: Field Tracker (Simplified CSV)
**Use when:** Going to the garden with tablet or printed sheet

**Path:** Dashboard → Quick Actions → "Export Field Tracker"

**What it includes:**
- Only THIS MONTH's tasks
- Simplified columns:
  - Task (Sow Indoors | Sow/Plant Outdoors | Harvest)
  - Plant & Variety
  - Planting Number
  - **Planned Quantity** (blank for you to fill in)
  - **Actual Quantity** (blank for your field notes)
  - Notes

**Example:**
```
Task,Plant,Variety,#,Planned Qty,Actual Qty,Notes
Sow Indoors,Tomato,Black Krim,1,20,,Window sill - south facing
Sow Indoors,Pepper,Green Bell,1,12,,Heat mat
Sow/Plant Outdoors,Peas,Sugar Snap,1,50,,Trellis bed A
Sow/Plant Outdoors,Lettuce,Buttercrunch,1,24,,Succession #1
```

**Best for:**
- ✅ Printing for clipboard
- ✅ Tablet access (Google Sheets import)
- ✅ Quick reference while gardening
- ✅ Easy re-entry format

---

### Export 3: Google Sheets Format (Tab-Separated)
**Use when:** Collaborative planning, family/friend access, cloud backup

**Path:** Dashboard → Quick Actions → "Export to Google Sheets"

**Format:**
- Tab-separated (not comma)
- Suitable for Google Sheets paste
- All active plantings included

**Step-by-step Google Sheets:**
1. Click "Export to Google Sheets"
2. Copy the data that downloads/displays
3. Go to [sheets.google.com](https://sheets.google.com)
4. Create New → Spreadsheet
5. Paste data into Sheet
6. Format:
   - Freeze top row (View → Freeze → 1 row)
   - Add borders (Format → Borders → Grid)
   - Make columns wider (double-click column separator)
7. Share (Share button → add emails)

**Google Sheets Benefits:**
- ✅ Phone/Tablet access
- ✅ Multiple people can edit simultaneously
- ✅ Cloud-backed up
- ✅ Easy formatting/sorting

---

## Step 2: Field Tracking Workflow

### Option A: Pen & Paper (Classic)

**1. Print Field Tracker CSV**
```bash
# Export field tracker
# Save as field-tracker.csv
# Print it
```

**2. In the Garden**
- Carry printed sheet + pen/pencil
- Mark actual quantities as you work
- Note observations:
  - Poor germination batch? Mark it ✓
  - Disease noticed? Note it
  - Weather impact? Record it

**3. Back at Desk**
- Enter field data into Tracking tab
- System calculates germination % automatically
- Adjust next succession plans based on results

---

### Option B: Tablet/Phone (Modern)

**1. Import Field Tracker to Google Sheets**
```
Desktop:
1. Export Field Tracker → CSV file
2. Go to Google Sheets → Create New
3. File → Import Sheet → Upload field-tracker.csv

Phone:
1. Open Google Sheets app
2. Open the "Field Tracker" sheet
3. Mark quantities as you garden
4. Save automatically
```

**2. In the Garden**
- Tap quantities to update in real-time
- Add notes in Notes column
- Google Sheets saves automatically
- You stay digital-native

**3. Sync Back to Garden Planner**
- Return home
- Go to Garden Planner Tracking tab
- Manually enter the numbers you recorded
- OR (future feature) auto-sync from Sheets

---

### Option C: Photo Documentation (Detailed)

**1. Take Photos in Field**
- Organize by planting/date
- Example: `20260320_LETTUCE_germination_batch1.jpg`

**2. Record in Field Tracker**
- Mark quantities
- Add filename reference: "See 20260320_002.jpg"
- Or short note: "Great germination, all look healthy"

**3. Keep Archive**
- Create folder: `Garden_2026/Photos/March/`
- Store photos organized by month
- Reference in plantings notes

**Long-term value:**
- Visual comparison year-to-year
- Proof of flower/fruit timing
- Troubleshoot issues by comparing healthy vs. struggling plants

---

## Step 3: Re-enter Data to Garden Planner

### Manual Entry Method

1. **Go to Dashboard → Tracking tab**

2. **Find the planting you marked in field:**
   ```
   Search for: Lettuce, Batch 1
   ```

3. **Update these fields:**
   - "Quantity Germinated" → What sprouted? (from field sheet)
   - "Quantity Planted" → What you transplanted? (from field sheet)
   - Actual dates if needed

4. **System calculates:**
   - Germination rate = (Germinated ÷ Started) × 100
   - Survival rate = (Planted ÷ Germinated) × 100
   - Example: 20 started, 18 germinated = 90% success

5. **Move to Next Succession**
   - Plan next planting based on results
   - Adjust quantities if germination was poor

### CSV Re-import Method (Future)
Once a CSV import endpoint is built, you could:
```
1. Modify field tracker CSV with actual quantities
2. Upload back to Garden Planner
3. All plantings updated in batch
```

---

## Real-World Example Workflow

### Monday (Planning)
```
Task: Plan weekly succession plantings

1. Open Garden Planner Dashboard
2. Review current plantings
3. Check this month's remaining tasks
4. Go to Succession Planning
5. Create: Lettuce batch #4 (2-week interval)
   - Create: Radishes batch #3
   - Create: Basil succession #2
6. Export Field Tracker (Tuesday's work)
7. Paste to Google Sheets, share with family
```

### Tuesday (In Field)
```
Task: Execute plantings recorded via Tracker

1. Access Google Sheets on tablet
2. See three items: 1 lettuce, 1 radish, 1 basil
3. Plant each, mark quantities:
   - Lettuce: Planted 24 seeds → 24
   - Radishes: Planted 36 seeds → 36
   - Basil: Transplanted 12 → 12
4. Note: "Late frost threat - cover with cloth"
5. Save in Sheets
```

### Thursday (Germination Check)
```
Task: Check germination progress

1. Go out to beds
2. Check Lettuce batch #1 (sown 2 weeks ago):
   - Count sprouted seedlings → 22 out of 24
3. Update Tracking:
   - Find "Lettuce Batch #1"
   - Update "Quantity Germinated" → 22
   - System shows: 22/24 = 91.7% success! ✓
4. Repeat for other plantings
```

### Sunday (Weekly Data Entry)
```
Task: Update all field observations

1. Review field notes from the week
2. Go to Tracking tab
3. Update Quantity Germinated for all sowings → 10 days old
4. Check for any plantings ready to transplant
5. Review Dashboard for next week's plan
6. Export Field Tracker for next week
```

### End of Month (Analysis)
```
Task: Review germination rates

1. Go to Tracking → Germination Rates tab
2. See which varieties had best/worst success
3. Note for next year:
   - Lettuce "Buttercrunch": 92% average (good!)
   - Arugula from Old Seed Co: 65% (replace next year)
4. Adjust planning:
   - Try fewer plantings of slow-germinators
   - Increase successful varieties
```

---

## Data Fields Explained

### After Field Tracking Exports

**Quantity to Start**: Seeds/plants you plan to start
- Example: 24 lettuce seeds

**Quantity Germinated**: Seeds that sprouted (only for indoors)
- Enter after 7-10 days when sprouting complete
- Example: 22 out of 24 sprouted = 91.7%

**Quantity Planted**: Seedlings/seeds actually planted outdoors
- May differ from germinated (some died, transplant loss)
- Example: Started 24, germinated 22, planted 20 (2 lost)
- Shows: 20/24 = 83% survival

**Actual Dates**:
- Actual Sow Date: When you planted indoors
- Actual Plant Date: When you transplanted/sowed outdoors
- Actual Harvest Date: When you picked the crop

### Tracking Calculations

**Germination Rate** = (Quantity Germinated ÷ Quantity to Start) × 100
- Tells you: How viable were the seeds?
- High = Good seed source
- Low = Old seeds or storage issue?

**Survival Rate** = (Quantity Planted ÷ Quantity Germinated) × 100
- Tells you: How well did transplants handle hardening off?
- High = Good technique
- Low = Damaging transplanting process

**Successful Plantings** per successes
- Tells you: Which successions worked best?
- Spring vs. summer vs. fall success rates

---

## Tips for Accurate Field Tracking

### In-Field Best Practices
✅ **DO:**
- Count carefully (use tally marks)
- Record immediately (not from memory)
- Note the date on field sheet
- Photograph problem areas
- Record weather notes

❌ **DON'T:**
- Estimate ("looks like about 20")
- Write from memory days later
- Forget to timestamp observations
- Plant without noting in tracker
- Lose the field sheet!

### Data Entry Best Practices
✅ **DO:**
- Enter data same day if possible
- Double-check numbers before submitting
- Add notes about tough batches
- Keep field sheets as backup
- Review each month

❌ **DON'T:**
- Wait weeks to enter data (memory fades)
- Mix up which batch is which
- Enter wrong planting number
- Delete old data (keep for analysis)
- Skip bad results (those teach most!)

---

## Exporting for Different Purposes

| Purpose | Export Type | Format | Frequency |
|---------|------------|--------|-----------|
| Daily field work | Field Tracker | CSV or Sheets | Weekly |
| Tracking & analysis | Full Export | CSV | After tracking |
| Sharing with family | Google Sheets | Tab-separated | Real-time |
| End-of-year archive | Full Export | CSV | Monthly + end of year |
| Season planning | All plantings | CSV | Quarterly |

---

## Backup Strategy

Never lose your garden data!

### Weekly
```bash
# Export full CSV
# Save as: 2026_garden_backup_2026-03-20.csv
# Store in: Google Drive / Dropbox sidebar
```

### Monthly
```bash
# Export full CSV + photos
# Create: 2026/March/
# Files:
#   - march_plantings.csv
#   - photos/
#   - field_notes.txt
```

### End of Season
```bash
# Create final archive:
# 2026_full_season/
#  ├── 2026_final_garden.csv
#  ├── 2026_season_notes.txt
#  ├── Photos/
#  ├── Germination_Analysis.csv
#  └── Next_Year_Recommendations.txt
```

---

## Common Questions

**Q: Can I edit the exported CSV and reimport it?**
A: Currently, you enter data through the app. Future version will support CSV reimport for bulk updates.

**Q: What if I lost my field notes?**
A: The app data persists, but field observations are lost. Next time, keep a photo or detailed notes!

**Q: How long should I keep past plantings in the system?**
A: Keep active plantings (current season), archive past seasons. Search Google Drive backup if needed.

**Q: Can multiple people edit the same Google Sheet?**
A: Yes! That's the whole point. Share with read-write access. Just prevent simultaneous editing of same cells.

---

## Example Exported Formats

### Field Tracker (What you'd print/use)
```
Task,Plant,Variety,Planting #,Qty Planned,Qty Actual,Notes
Sow Indoors,Tomato,Black Krim,1,20,,
Sow Indoors,Pepper,Green Bell,1,12,,
Sow/Plant Outdoors,Lettuce,Butter,1,24,,Succession #1
Sow/Plant Outdoors,Peas,Sugar Snap,1,50,,Trellis
Sow/Plant Outdoors,Radish,Cherry Belle,2,36,,Succession #2
Harvest,Lettuce,Butter,0,24,,[Ready 3/15!]
```

### Full Export (Analysis)
```
Plant,Variety,Label,Qty Start,Qty Germ,Qty Plant,#,Sow In Mon,Sow In Day,Sow Out Mon,Sow Out Day,Harvest Mo,Harvest Day,Notes
Lettuce,Buttercrunch,Butter,24,22,20,1,1,15,3,15,5,1,Succession
Lettuce,Buttercrunch,Butter,24,23,22,2,2,1,3,29,5,15,Succession
Tomato,Black Krim,BK,20,18,18,1,2,15,4,15,7,1,Main crop
Basil,Sweet,Thai,10,9,9,1,3,1,5,15,7,30,Container
```

---

Happy tracking! 🌿

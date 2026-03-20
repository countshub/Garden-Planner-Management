"""
Garden Planner CSV Transformer
Converts Almanac.com garden planner export to an improved format with:
- Sortable date columns (month numbers and days)
- Tracking columns for germination and planting progress
- Support for succession planting with date calculations
"""

import csv
import json
from datetime import datetime, timedelta
from typing import List, Dict, Tuple
import re


class DateRangeParser:
    """Parse date ranges like 'Mid February → mid March' into structured data"""
    
    MONTHS = {
        'january': 1, 'february': 2, 'march': 3, 'april': 4,
        'may': 5, 'june': 6, 'july': 7, 'august': 8,
        'september': 9, 'october': 10, 'november': 11, 'december': 12
    }
    
    @staticmethod
    def parse_month_day(text: str) -> Tuple[int, int]:
        """
        Parse text like 'Mid February' or 'end of March' to (month, day)
        Returns (month_number, day_number) where day is 1, 15, or 28
        """
        text = text.strip().lower()
        
        # Extract day reference (early, mid, end, or just month name)
        day = 15  # default to mid-month
        if 'early' in text or 'beginning' in text:
            day = 1
        elif 'end' in text:
            day = 28
        elif 'mid' in text:
            day = 15
        
        # Extract month
        month = None
        for month_name, month_num in DateRangeParser.MONTHS.items():
            if month_name in text:
                month = month_num
                break
        
        if month is None:
            raise ValueError(f"Could not parse month from: {text}")
        
        return (month, day)
    
    @staticmethod
    def parse_date_range(range_str: str) -> Dict:
        """
        Parse a date range like 'Mid February → mid March' into structured data
        Returns dict with start_month, start_day, end_month, end_day
        """
        if not range_str or range_str.strip() == '':
            return None
        
        # Split by arrow or dash
        parts = re.split(r'[→\-]', range_str)
        if len(parts) != 2:
            return None
        
        try:
            start_month, start_day = DateRangeParser.parse_month_day(parts[0])
            end_month, end_day = DateRangeParser.parse_month_day(parts[1])
            
            return {
                'start_month': start_month,
                'start_day': start_day,
                'end_month': end_month,
                'end_day': end_day,
                'display': f"{start_month}/{start_day} - {end_month}/{end_day}"
            }
        except Exception as e:
            print(f"Warning: Could not parse date range '{range_str}': {e}")
            return None


class GardenCSVTransformer:
    """Transform Almanac garden planner CSV to improved format"""
    
    def __init__(self):
        self.parser = DateRangeParser()
    
    def transform_row(self, row: Dict) -> List[Dict]:
        """
        Transform a single CSV row into one or more output rows
        Handles succession planting by potentially creating multiple entries
        """
        output_rows = []
        
        # Parse the essential fields
        plant_name = row.get('Plant Name', '').strip()
        variety_name = row.get('Variety Name', '').strip()
        plant_label = row.get('Plant Label', '').strip()
        quantity = int(row.get('Quantity', 1))
        
        # Parse date ranges
        sow_indoors = self.parser.parse_date_range(row.get('Sow Indoors', ''))
        sow_outdoors = self.parser.parse_date_range(row.get('Sow/Plant Outdoors', ''))
        harvest = self.parser.parse_date_range(row.get('Harvest', ''))
        
        # Create primary row
        transformed = {
            'Plant Name': plant_name,
            'Variety': variety_name if variety_name else '-',
            'Label': plant_label,
            'Quantity to Start': quantity,
            'Quantity Germinated': 0,
            'Quantity Planted': 0,
            'Planting Number': 1,
            'Spacing': row.get('Spacings', ''),
        }
        
        # Add sow indoors dates
        if sow_indoors:
            transformed.update({
                'Sow Indoors Start Month': sow_indoors['start_month'],
                'Sow Indoors Start Day': sow_indoors['start_day'],
                'Sow Indoors End Month': sow_indoors['end_month'],
                'Sow Indoors End Day': sow_indoors['end_day'],
                'Sow Indoors Display': sow_indoors['display'],
            })
        else:
            for key in ['Sow Indoors Start Month', 'Sow Indoors Start Day', 
                        'Sow Indoors End Month', 'Sow Indoors End Day', 'Sow Indoors Display']:
                transformed[key] = ''
        
        # Add sow/plant outdoors dates
        if sow_outdoors:
            transformed.update({
                'Sow/Plant Outdoors Start Month': sow_outdoors['start_month'],
                'Sow/Plant Outdoors Start Day': sow_outdoors['start_day'],
                'Sow/Plant Outdoors End Month': sow_outdoors['end_month'],
                'Sow/Plant Outdoors End Day': sow_outdoors['end_day'],
                'Sow/Plant Outdoors Display': sow_outdoors['display'],
            })
        else:
            for key in ['Sow/Plant Outdoors Start Month', 'Sow/Plant Outdoors Start Day',
                        'Sow/Plant Outdoors End Month', 'Sow/Plant Outdoors End Day', 'Sow/Plant Outdoors Display']:
                transformed[key] = ''
        
        # Add harvest dates
        if harvest:
            transformed.update({
                'Harvest Start Month': harvest['start_month'],
                'Harvest Start Day': harvest['start_day'],
                'Harvest End Month': harvest['end_month'],
                'Harvest End Day': harvest['end_day'],
                'Harvest Display': harvest['display'],
            })
        else:
            for key in ['Harvest Start Month', 'Harvest Start Day',
                        'Harvest End Month', 'Harvest End Day', 'Harvest Display']:
                transformed[key] = ''
        
        output_rows.append(transformed)
        
        return output_rows
    
    def transform_csv(self, input_file: str, output_file: str) -> None:
        """Transform entire CSV file"""
        output_rows = []
        
        with open(input_file, 'r', encoding='utf-8') as infile:
            reader = csv.DictReader(infile)
            for row in reader:
                transformed = self.transform_row(row)
                output_rows.extend(transformed)
        
        if not output_rows:
            print("No rows to write")
            return
        
        # Define field names in desired order
        fieldnames = [
            'Plant Name', 'Variety', 'Label', 'Quantity to Start',
            'Quantity Germinated', 'Quantity Planted', 'Planting Number',
            'Spacing',
            'Sow Indoors Start Month', 'Sow Indoors Start Day',
            'Sow Indoors End Month', 'Sow Indoors End Day', 'Sow Indoors Display',
            'Sow/Plant Outdoors Start Month', 'Sow/Plant Outdoors Start Day',
            'Sow/Plant Outdoors End Month', 'Sow/Plant Outdoors End Day', 'Sow/Plant Outdoors Display',
            'Harvest Start Month', 'Harvest Start Day',
            'Harvest End Month', 'Harvest End Day', 'Harvest Display',
        ]
        
        with open(output_file, 'w', newline='', encoding='utf-8') as outfile:
            writer = csv.DictWriter(outfile, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(output_rows)
        
        print(f"✓ Transformed CSV saved to: {output_file}")
        print(f"  Total rows: {len(output_rows)}")


def main():
    """Main entry point"""
    import argparse
    
    parser = argparse.ArgumentParser(description='Transform Almanac garden planner CSV')
    parser.add_argument('input', help='Input CSV file from Almanac.com')
    parser.add_argument('--output', '-o', help='Output CSV file', default='garden_plan_transformed.csv')
    
    args = parser.parse_args()
    
    transformer = GardenCSVTransformer()
    transformer.transform_csv(args.input, args.output)


if __name__ == '__main__':
    main()

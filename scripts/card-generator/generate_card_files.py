#!/usr/bin/env python3
"""
Script to generate TypeScript card files from JSON card data.

For each internal name in the provided list, this script:
1. Checks if the corresponding JSON file exists in test/json/Card/
2. Reads the JSON to extract card type, set information, and ID
3. Generates a TypeScript file with the appropriate base class
4. Places the file in the correct folder structure based on set code
"""

import json
import os
import re
from pathlib import Path
from typing import Dict, Optional, Tuple


def to_pascal_case(internal_name: str) -> str:
    """
    Convert internal_name to PascalCase class name.
    
    Removes invalid characters (hyphens, commas, periods, etc.) and converts to valid TypeScript class name.
    
    Examples:
    - "archimedes_exasperated owl" -> "ArchimedesExasperatedOwl"
    - "zero to hero" -> "ZeroToHero"
    - "zipper_astute decoy" -> "ZipperAstuteDecoy"
    - "daisy duck_spotless food-fighter" -> "DaisyDuckSpotlessFoodFighter"
    - "fix-it felix, jr._trusty builder" -> "FixItFelixJrTrustyBuilder"
    """
    # Replace special characters with spaces, then split by spaces/underscores
    # Remove hyphens, commas, periods, apostrophes, and other special chars
    cleaned = re.sub(r'[^\w\s]', ' ', internal_name)
    # Split by spaces and underscores
    parts = re.split(r'[\s_]+', cleaned)
    # Capitalize first letter of each part and join, filtering out empty parts
    result = ''.join(word.capitalize() for word in parts if word)
    # Ensure it starts with a letter (not a number)
    if result and result[0].isdigit():
        result = 'Card' + result
    return result


def get_set_number(set_code: str) -> str:
    """
    Map set code to set number for folder structure.
    
    The folder structure uses set numbers (e.g., 05_SSK) which are different
    from individual card numbers within a set.
    """
    set_code_mapping = {
        'TFC': '01',
        'ROF': '02',
        'INK': '03',
        'URS': '04',
        'SSK': '05',
        'AZS': '06',
        'ARI': '07',
        'JAF': '08',
        'FAB': '09',
        'WHI': '10',
        'WSP': '11',
        'WIL': '12',
        'ATV': '13',
    }
    
    set_code_upper = set_code.upper()
    if set_code_upper not in set_code_mapping:
        raise ValueError(f"Unknown set code: {set_code}")
    
    return set_code_mapping[set_code_upper]


def get_base_class_and_folder(card_type: str) -> Tuple[str, str]:
    """
    Get the base class name and folder name based on card type.
    
    Returns:
        Tuple of (base_class_name, folder_name)
    """
    type_mapping = {
        'character': ('CharacterCard', 'characters'),
        'song': ('SongCard', 'songs'),
        'action': ('ActionCard', 'actions'),
        'item': ('ItemCard', 'items'),
        'location': ('LocationCard', 'locations'),
    }
    
    card_type_lower = card_type.lower()
    if card_type_lower not in type_mapping:
        raise ValueError(f"Unknown card type: {card_type}")
    
    return type_mapping[card_type_lower]


def get_relative_import_depth(set_folder: str) -> str:
    """
    Calculate the relative import depth based on folder structure.
    
    For example:
    - "05_SSK/characters" -> "../../../core/card/"
    - "01_TFC/actions" -> "../../../core/card/"
    """
    # Count the depth: set folder + type folder = 2 levels
    return "../../../core/card/"


def generate_ts_file_content(
    class_name: str,
    base_class: str,
    card_id: str,
    internal_name: str,
    import_path: str
) -> str:
    """
    Generate the TypeScript file content.
    
    Escapes apostrophes in internal_name with backslash to handle them in single-quoted strings.
    """
    # Escape apostrophes by replacing ' with \'
    escaped_internal_name = internal_name.replace("'", "\\'")
    
    return f"""import {{ {base_class} }} from '{import_path}{base_class}';


export default class {class_name} extends {base_class} {{
    protected override getImplementationId () {{
        return {{
            id: '{card_id}',
            internalName: '{escaped_internal_name}',
        }};
    }}
}}
"""


def read_json_file(json_path: Path) -> Optional[Dict]:
    """Read and parse JSON file."""
    try:
        with open(json_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return None
    except json.JSONDecodeError as e:
        print(f"Error parsing JSON file {json_path}: {e}")
        return None


def generate_card_file(
    internal_name: str,
    base_dir: Path,
    json_dir: Path
) -> bool:
    """
    Generate a TypeScript card file for the given internal name.
    
    Returns:
        True if file was created successfully, False otherwise
    """
    # Check if JSON file exists
    json_filename = f"{internal_name}.json"
    json_path = json_dir / json_filename
    
    if not json_path.exists():
        print(f"⚠️  JSON file not found: {json_path}")
        return False
    
    # Read JSON data
    card_data = read_json_file(json_path)
    if not card_data:
        print(f"⚠️  Failed to read JSON file: {json_path}")
        return False
    
    # Extract required information
    card_type = card_data.get('type', '').lower()
    set_id = card_data.get('set_id', {})
    set_code = set_id.get('set', '')
    card_id = card_data.get('id', '')
    
    if not all([card_type, set_code, card_id]):
        print(f"⚠️  Missing required fields in JSON: {json_path}")
        print(f"   Type: {card_type}, Set: {set_code}, ID: {card_id}")
        return False
    
    # Get set number for folder structure
    try:
        set_number = get_set_number(set_code)
    except ValueError as e:
        print(f"⚠️  {e} for card: {internal_name}")
        return False
    
    # Get base class and folder
    try:
        base_class, type_folder = get_base_class_and_folder(card_type)
    except ValueError as e:
        print(f"⚠️  {e} for card: {internal_name}")
        return False
    
    # Convert internal_name to PascalCase class name
    class_name = to_pascal_case(internal_name)
    
    # Determine file paths
    # IMPORTANT: The filename must match the class name exactly
    set_folder = f"{set_number}_{set_code}"
    target_dir = base_dir / "server" / "game" / "cards" / set_folder / type_folder
    ts_filename = f"{class_name}.ts"  # Filename matches class name
    ts_path = target_dir / ts_filename
    
    # Check if file already exists
    if ts_path.exists():
        print(f"⏭️  File already exists: {ts_path}")
        return False
    
    # Create directory if it doesn't exist
    target_dir.mkdir(parents=True, exist_ok=True)
    
    # Generate file content
    import_path = get_relative_import_depth(set_folder)
    content = generate_ts_file_content(
        class_name=class_name,
        base_class=base_class,
        card_id=card_id,
        internal_name=internal_name,
        import_path=import_path
    )
    
    # Write file
    try:
        with open(ts_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"✅ Created: {ts_path}")
        return True
    except Exception as e:
        print(f"❌ Error writing file {ts_path}: {e}")
        return False


def main():
    """Main function to process list of internal names."""
    import sys
    
    # Get base directory (illumineers-arena)
    script_dir = Path(__file__).parent
    base_dir = script_dir.parent.parent
    
    # Define paths
    json_dir = base_dir / "test" / "json" / "Card"
    
    # Check if JSON directory exists
    if not json_dir.exists():
        print(f"❌ JSON directory not found: {json_dir}")
        sys.exit(1)
    
    # Get list of internal names from command line arguments or stdin
    if len(sys.argv) > 1:
        # Read from command line arguments
        internal_names = sys.argv[1:]
    else:
        # Read from stdin (one per line)
        print("Enter internal names (one per line, press Ctrl+D when done):")
        internal_names = [line.strip() for line in sys.stdin if line.strip()]
    
    if not internal_names:
        print("❌ No internal names provided")
        print("Usage: python generate_card_files.py <internal_name1> <internal_name2> ...")
        print("   or: echo 'internal_name1\ninternal_name2' | python generate_card_files.py")
        sys.exit(1)
    
    print(f"📋 Processing {len(internal_names)} card(s)...\n")
    
    # Process each internal name
    success_count = 0
    skip_count = 0
    error_count = 0
    
    for internal_name in internal_names:
        result = generate_card_file(internal_name, base_dir, json_dir)
        if result:
            success_count += 1
        elif result is False:
            # Check if it was skipped (file exists) or error
            set_folder_pattern = re.compile(r'\d+_[A-Z]+')
            # We can't easily check if it was skipped vs error without re-reading JSON
            # For now, count as error if JSON doesn't exist, skip otherwise
            json_path = json_dir / f"{internal_name}.json"
            if json_path.exists():
                skip_count += 1
            else:
                error_count += 1
    
    # Print summary
    print(f"\n📊 Summary:")
    print(f"   ✅ Created: {success_count}")
    print(f"   ⏭️  Skipped: {skip_count}")
    print(f"   ❌ Errors: {error_count}")


if __name__ == "__main__":
    main()


#!/usr/bin/env python3
"""
Script to filter character cards based on specific rules.

Filters JSON files in test/json/Card folder by:
- type = "character"
- set_id.set = (user input)

Filtering rules:
1. If keywords is empty: keep the JSON only if rules_text is empty or "" or undefined
2. If keywords is not empty: check if rules_text has some words all caps locked.
   If it has all caps words, ignore the file.

Returns a list of filenames (without .json extension) that passed the filters.
"""

import json
import re
from pathlib import Path
from typing import List, Optional


def has_all_caps_words(text: str) -> bool:
    """
    Check if text contains words that are all caps (at least 2 characters).
    
    Examples:
    - "BIG PRIZE Whenever" -> True (has "BIG" and "PRIZE")
    - "Evasive (Only characters" -> False (no all caps words)
    - "BLOW THE WHISTLE When" -> True (has "BLOW", "THE", "WHISTLE")
    - "Vanish (When an opponent..." -> False (no all caps words)
    """
    if not text:
        return False
    
    # Find words that are all caps and at least 2 characters long
    # This regex finds sequences of uppercase letters (at least 2) that are word boundaries
    all_caps_pattern = r'\b[A-Z]{2,}\b'
    matches = re.findall(all_caps_pattern, text)
    
    # We want to find standalone all-caps words/phrases
    # Common patterns: "BIG PRIZE", "BLOW THE WHISTLE", "GRASPING TRUNK"
    # These are ability names in all caps
    if len(matches) >= 1:
        # Check if we have at least one all-caps word that's not part of a parenthetical
        # We'll consider it an all-caps word if it's 2+ characters and all uppercase
        for match in matches:
            if len(match) >= 2 and match.isupper():
                return True
    
    return False


def should_keep_card(card_data: dict) -> bool:
    """
    Determine if a card should be kept based on the filtering rules.
    
    Rules:
    1. If keywords is empty: keep only if rules_text is empty/""/undefined
    2. If keywords is not empty: keep only if rules_text does NOT have all caps words
    """
    keywords = card_data.get('keywords', [])
    rules_text = card_data.get('rules_text', '')
    
    # Normalize rules_text: treat None, empty string, or undefined as empty
    if rules_text is None or rules_text == '':
        rules_text = ''
    
    # Rule 1: If keywords is empty, keep only if rules_text is empty
    if not keywords or len(keywords) == 0:
        return rules_text == ''
    
    # Rule 2: If keywords is not empty, check if rules_text has all caps words
    # If it has all caps words, ignore (return False)
    if has_all_caps_words(rules_text):
        return False
    
    # If keywords is not empty and no all caps words, keep it
    return True


def read_json_file(json_path: Path) -> Optional[dict]:
    """Read and parse JSON file."""
    try:
        with open(json_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return None
    except json.JSONDecodeError as e:
        print(f"⚠️  Error parsing JSON file {json_path}: {e}")
        return None
    except Exception as e:
        print(f"⚠️  Error reading file {json_path}: {e}")
        return None


def filter_ssk_characters(json_dir: Path, set_code: str) -> List[str]:
    """
    Filter character cards by set code and return list of internal names.
    
    Args:
        json_dir: Directory containing JSON card files
        set_code: The set code to filter by (e.g., "SSK")
    
    Returns:
        List of internal names (filenames without .json extension) that passed filters
    """
    filtered_cards = []
    
    if not json_dir.exists():
        print(f"❌ JSON directory not found: {json_dir}")
        return []
    
    # Iterate through all JSON files
    json_files = list(json_dir.glob("*.json"))
    print(f"📋 Scanning {len(json_files)} JSON files...\n")
    
    for json_path in json_files:
        card_data = read_json_file(json_path)
        if not card_data:
            continue
        
        # Filter by type = "character"
        card_type = card_data.get('type', '').lower()
        if card_type != 'character':
            continue
        
        # Filter by set_id.set = set_code
        set_id = card_data.get('set_id', {})
        card_set_code = set_id.get('set', '')
        if card_set_code != set_code:
            continue
        
        # Apply filtering rules
        if should_keep_card(card_data):
            # Get internal_name or use filename without extension
            internal_name = card_data.get('internal_name', '')
            if not internal_name:
                internal_name = json_path.stem
            
            filtered_cards.append(internal_name)
            print(f"✅ {internal_name}")
        else:
            # Optionally show filtered out cards for debugging
            internal_name = card_data.get('internal_name', json_path.stem)
            keywords = card_data.get('keywords', [])
            rules_text = card_data.get('rules_text', '')
            if not keywords or len(keywords) == 0:
                reason = "keywords empty but rules_text not empty"
            else:
                reason = "has all caps words in rules_text"
            print(f"⏭️  {internal_name} (filtered: {reason})")
    
    return filtered_cards


def main():
    """Main function."""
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
    
    # Ask for set_id.set input
    set_code = input("Enter set_id.set to filter by (e.g., SSK): ").strip()
    if not set_code:
        print("❌ Set code cannot be empty")
        sys.exit(1)
    
    print(f"\n🔍 Filtering {set_code} character cards...\n")
    
    # Filter cards
    filtered_list = filter_ssk_characters(json_dir, set_code)
    
    # Print summary
    print(f"\n📊 Summary:")
    print(f"   ✅ Cards that passed filters: {len(filtered_list)}")
    
    # Print the list
    print(f"\n📝 Filtered card list ({len(filtered_list)} items):")
    print("-" * 60)
    for card_name in sorted(filtered_list):
        print(f'  "{card_name}"')
    
    # Also save to a file for easy use
    output_file = script_dir / f"filtered_{set_code.lower()}_characters.txt"
    with open(output_file, 'w', encoding='utf-8') as f:
        for card_name in sorted(filtered_list):
            f.write(f"{card_name}\n")
    
    print(f"\n💾 List saved to: {output_file}")
    print(f"\n💡 You can use this list with generate_card_files.py:")
    print(f"   cat {output_file} | python generate_card_files.py")


if __name__ == "__main__":
    main()


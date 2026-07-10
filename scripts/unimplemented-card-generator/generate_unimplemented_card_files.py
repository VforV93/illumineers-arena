#!/usr/bin/env python3
"""
Generate TypeScript card files for unimplemented cards listed in
`scripts/extractUnimplemented/unimplemented_cards.txt`.

This script is similar to `scripts/card-generator/generate_card_files.py`,
but instead of taking internal names, it:

- Reads human-readable card titles from `unimplemented_cards.txt`
  (lines like: `1 Minnie Mouse - Daring Defender`)
- Finds the corresponding JSON in `test/json/Card/` by matching:
    JSON `name` + optional `subtitle`  <->  title in `unimplemented_cards.txt`
- Uses the JSON:
    - `type`, `set_id.set`, and `id` to determine folder and ID
    - `internal_name` for the implementation ID
- Creates the `.ts` file under `server/game/cards/...` if it does not exist
- Inserts a comment in the generated `.ts` with the JSON's rules/flavor text
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Dict, Iterable, List, Optional, Tuple


# ---------------------------------------------------------------------------
# Helpers largely mirrored from scripts/card-generator/generate_card_files.py
# ---------------------------------------------------------------------------

def to_pascal_case(internal_name: str) -> str:
    """
    Convert internal_name to PascalCase class name.

    Examples:
    - "archimedes_exasperated owl" -> "ArchimedesExasperatedOwl"
    - "zero to hero" -> "ZeroToHero"
    - "zipper_astute decoy" -> "ZipperAstuteDecoy"
    """
    cleaned = re.sub(r"[^\w\s]", " ", internal_name)
    parts = re.split(r"[\s_]+", cleaned)
    result = "".join(word.capitalize() for word in parts if word)
    if result and result[0].isdigit():
        result = "Card" + result
    return result


def get_set_number(set_code: str) -> str:
    """Map set code (TFC, INK, ... ) to the numeric folder prefix."""
    set_code_mapping = {
        "TFC": "01",
        "ROF": "02",
        "INK": "03",
        "URS": "04",
        "SSK": "05",
        "AZS": "06",
        "ARI": "07",
        "JAF": "08",
        "FAB": "09",
        "WHI": "10",
        "WSP": "11",
        "WIL": "12",
        "ATV": "13",
    }

    set_code_upper = set_code.upper()
    if set_code_upper not in set_code_mapping:
        raise ValueError(f"Unknown set code: {set_code}")

    return set_code_mapping[set_code_upper]


def get_base_class_and_folder(card_type: str) -> Tuple[str, str]:
    """Get (base_class_name, folder_name) from JSON `type`."""
    type_mapping = {
        "character": ("CharacterCard", "characters"),
        "song": ("SongCard", "songs"),
        "action": ("ActionCard", "actions"),
        "item": ("ItemCard", "items"),
        "location": ("LocationCard", "locations"),
    }

    card_type_lower = card_type.lower()
    if card_type_lower not in type_mapping:
        raise ValueError(f"Unknown card type: {card_type}")

    return type_mapping[card_type_lower]


def get_relative_import_depth() -> str:
    """
    Relative import path from set/type folder to `core/card/`.

    Matches the existing generator: "../../../core/card/".
    """
    return "../../../core/card/"


def read_json_file(json_path: Path) -> Optional[Dict]:
    try:
        with json_path.open("r", encoding="utf-8") as f:
            return json.load(f)
    except (OSError, json.JSONDecodeError) as e:
        print(f"⚠️  Error reading JSON {json_path}: {e}")
        return None


def canonical_title(title: str) -> str:
    """
    Build a canonical key from a display title (e.g. 'Minnie Mouse - Daring Defender')
    by stripping non-alphanumeric characters and lowercasing.
    """
    title = title.strip()
    if not title:
        return ""
    cleaned = re.sub(r"[^A-Za-z0-9]", "", title)
    return cleaned.lower()


def build_json_title_index(json_dir: Path) -> Dict[str, List[Tuple[str, Path]]]:
    """
    Scan `json_dir` for card JSON files and build an index:

        canonical_title("Name - Subtitle" or "Name") -> [(display_title, path), ...]
    """
    index: Dict[str, List[Tuple[str, Path]]] = {}

    for json_path in json_dir.glob("*.json"):
        data = read_json_file(json_path)
        if not data:
            continue

        name = data.get("name")
        subtitle = data.get("subtitle")
        if not name:
            continue

        if subtitle:
            display_title = f"{name} - {subtitle}"
        else:
            display_title = name

        key = canonical_title(display_title)
        if not key:
            continue

        index.setdefault(key, []).append((display_title, json_path))

    return index


def parse_unimplemented_line(line: str) -> Tuple[Optional[int], Optional[str]]:
    """
    Parse a line from `unimplemented_cards.txt`, e.g.:

        "1 Minnie Mouse - Daring Defender"

    Returns (quantity, title) or (None, None) if the line is unusable.
    """
    raw = line.strip()
    if not raw:
        return None, None

    m = re.match(r"^\s*(\d+)\s+(.+)$", raw)
    if not m:
        return None, None

    qty = int(m.group(1))
    title = m.group(2).strip()
    if not title:
        return None, None

    return qty, title


def generate_ts_file_content(
    class_name: str,
    base_class: str,
    card_id: str,
    internal_name: str,
    import_path: str,
    rules_text: Optional[str],
    flavor_text: Optional[str],
) -> str:
    """
    Generate the TypeScript file content, including a comment with the
    JSON `rules_text` / `flavor_text` if present.
    """
    escaped_internal_name = internal_name.replace("'", "\\'")

    comment_lines: List[str] = []
    if rules_text:
        single_line_rules = " ".join(rules_text.split())
        comment_lines.append(f"// rules_text: {single_line_rules}")
    if flavor_text:
        single_line_flavor = " ".join(flavor_text.split())
        comment_lines.append(f"// flavor_text: {single_line_flavor}")

    comment_block = ""
    if comment_lines:
        comment_block = "\n" + "\n".join(comment_lines) + "\n\n"

    return (
        f"import {{ {base_class} }} from '{import_path}{base_class}';\n"
        f"\n"
        f"{comment_block}"
        f"export default class {class_name} extends {base_class} {{\n"
        f"    protected override getImplementationId () {{\n"
        f"        return {{\n"
        f"            id: '{card_id}',\n"
        f"            internalName: '{escaped_internal_name}',\n"
        f"        }};\n"
        f"    }}\n"
        f"}}\n"
    )


def generate_card_from_json(
    display_title: str,
    json_path: Path,
    base_dir: Path,
) -> bool:
    """
    Given a display title and its JSON path, generate the TypeScript card file
    if it does not already exist. Returns True if a file was created.
    """
    card_data = read_json_file(json_path)
    if not card_data:
        return False

    card_type = card_data.get("type", "").lower()
    set_id = card_data.get("set_id", {})
    set_code = set_id.get("set", "")
    card_id = card_data.get("id", "")
    internal_name = card_data.get("internal_name")

    if not internal_name:
        # Fallback: derive from name/subtitle if needed
        name = card_data.get("name", "")
        subtitle = card_data.get("subtitle", "")
        if subtitle:
            internal_name = f"{name}_{subtitle}".lower()
        else:
            internal_name = name.lower()

    if not all([card_type, set_code, card_id, internal_name]):
        print(f"⚠️  Missing required data in JSON {json_path} for '{display_title}'")
        return False

    try:
        set_number = get_set_number(set_code)
        base_class, type_folder = get_base_class_and_folder(card_type)
    except ValueError as e:
        print(f"⚠️  {e} for '{display_title}' ({json_path})")
        return False

    class_name = to_pascal_case(internal_name)
    set_folder = f"{set_number}_{set_code}"
    target_dir = base_dir / "server" / "game" / "cards" / set_folder / type_folder
    ts_path = target_dir / f"{class_name}.ts"

    if ts_path.exists():
        print(f"⏭️  Skipping '{display_title}' – TS file already exists at {ts_path}")
        return False

    target_dir.mkdir(parents=True, exist_ok=True)

    rules_text = card_data.get("rules_text")
    flavor_text = card_data.get("flavor_text")
    import_path = get_relative_import_depth()

    content = generate_ts_file_content(
        class_name=class_name,
        base_class=base_class,
        card_id=card_id,
        internal_name=internal_name,
        import_path=import_path,
        rules_text=rules_text,
        flavor_text=flavor_text,
    )

    try:
        with ts_path.open("w", encoding="utf-8") as f:
            f.write(content)
        print(f"✅ Created: {ts_path} (from '{display_title}')")
        return True
    except OSError as e:
        print(f"❌ Error writing TS file {ts_path}: {e}")
        return False


def main() -> None:
    script_dir = Path(__file__).parent
    base_dir = script_dir.parent.parent  # .../illumineers-arena

    unimplemented_path = base_dir / "scripts" / "extractUnimplemented" / "unimplemented_cards.txt"
    json_dir = base_dir / "test" / "json" / "Card"

    if not unimplemented_path.exists():
        raise SystemExit(f"unimplemented_cards.txt not found at: {unimplemented_path}")
    if not json_dir.exists():
        raise SystemExit(f"Card JSON directory not found: {json_dir}")

    print(f"📋 Reading unimplemented list from {unimplemented_path}")

    with unimplemented_path.open("r", encoding="utf-8") as f:
        raw_lines = f.readlines()

    entries: List[Tuple[int, str]] = []
    for line in raw_lines:
        qty, title = parse_unimplemented_line(line)
        if qty is None or not title:
            continue
        entries.append((qty, title))

    if not entries:
        print("❌ No valid entries found in unimplemented_cards.txt")
        return

    print(f"🔍 Building JSON index from {json_dir} ...")
    index = build_json_title_index(json_dir)

    created = 0
    skipped = 0
    missing = 0
    ambiguous = 0

    for qty, title in entries:
        key = canonical_title(title)
        matches = index.get(key)

        if not matches:
            print(f"❓ No JSON match found for '{title}' (qty {qty})")
            missing += 1
            continue

        if len(matches) > 1:
            print(f"⚠️  Ambiguous title '{title}' (qty {qty}) – matches:")
            for disp, path in matches:
                print(f"    - {disp} ({path})")
            ambiguous += 1
            continue

        display_title, json_path = matches[0]
        if generate_card_from_json(display_title, json_path, base_dir):
            created += 1
        else:
            skipped += 1

    print("\n📊 Summary:")
    print(f"   ✅ Created: {created}")
    print(f"   ⏭️  Skipped (already existed or failed to write): {skipped}")
    print(f"   ❓ Missing JSON: {missing}")
    print(f"   ⚠️  Ambiguous title matches: {ambiguous}")


if __name__ == "__main__":
    main()


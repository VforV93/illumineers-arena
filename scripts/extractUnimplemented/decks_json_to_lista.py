#!/usr/bin/env python3
"""
Convert a decks JSON file (e.g. illumineers-global.decks.json) into a lista-style
text file (e.g. lista.txt), using _cardMap.json to resolve card IDs to names.

Input JSON: array of {"_id": "<number>_<SET>", "count": <n>}
Output: one line per entry: "<count> <name> - <subtitle>" (or "<count> <name>" if no subtitle)
"""

from __future__ import annotations

import json
import sys
from pathlib import Path


def load_card_map(card_map_path: Path) -> dict[str, dict]:
    """Load _cardMap.json and index by id. Returns dict id -> {name, subtitle}."""
    with card_map_path.open("r", encoding="utf-8") as f:
        cards = json.load(f)
    return {c["id"]: {"name": c["name"], "subtitle": c.get("subtitle", "")} for c in cards}


def format_line(count: int, name: str, subtitle: str) -> str:
    """Format a single line for lista: 'count name - subtitle' or 'count name' if no subtitle."""
    if subtitle:
        return f"{count} {name} - {subtitle}"
    return f"{count} {name}"


def main() -> None:
    script_dir = Path(__file__).parent
    project_root = script_dir.parent.parent  # illumineers-arena

    default_decks = script_dir / "illumineers-global.decks.json"
    default_card_map = project_root / "test" / "json" / "_cardMap.json"
    default_output = script_dir / "lista.txt"

    decks_path = Path(sys.argv[1]) if len(sys.argv) > 1 else default_decks
    output_path = Path(sys.argv[2]) if len(sys.argv) > 2 else default_output
    card_map_path = Path(sys.argv[3]) if len(sys.argv) > 3 else default_card_map

    if not decks_path.exists():
        raise SystemExit(f"Decks file not found: {decks_path}")
    if not card_map_path.exists():
        raise SystemExit(f"Card map not found: {card_map_path}")

    card_map = load_card_map(card_map_path)

    with decks_path.open("r", encoding="utf-8") as f:
        entries = json.load(f)

    lines: list[str] = []
    missing = 0
    for entry in entries:
        card_id = entry.get("_id")
        count = entry.get("count", 0)
        if not card_id or count <= 0:
            continue
        info = card_map.get(card_id)
        if not info:
            missing += 1
            # Optional: write a placeholder so line count matches
            lines.append(f"{count} ??? ({card_id})")
            continue
        line = format_line(count, info["name"], info["subtitle"])
        lines.append(line)

    output_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Read {len(entries)} entries from {decks_path}")
    if missing:
        print(f"Warning: {missing} card IDs not found in card map")
    print(f"Wrote {len(lines)} lines to {output_path}")


if __name__ == "__main__":
    main()

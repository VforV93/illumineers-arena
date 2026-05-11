#!/usr/bin/env python3
"""
Generate a lista-style text file for all cards in a given set code,
using _cardMap.json to resolve card IDs to names.

Input: set code (e.g. "TFC")
Output: one line per card in that set: "<count> <name> - <subtitle>" (or "<count> <name>" if no subtitle)
"""

from __future__ import annotations

import sys
from pathlib import Path

from decks_json_to_lista import load_card_map, format_line


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit(
            "Usage: set_to_lista.py <SET_CODE> [output_path] [card_map_path]\n"
            "Example: set_to_lista.py TFC"
        )

    set_code = sys.argv[1].upper()

    script_dir = Path(__file__).parent
    project_root = script_dir.parent.parent  # illumineers-arena

    default_card_map = project_root / "test" / "json" / "_cardMap.json"
    default_output = script_dir / f"lista_{set_code}.txt"

    output_path = Path(sys.argv[2]) if len(sys.argv) > 2 else default_output
    card_map_path = Path(sys.argv[3]) if len(sys.argv) > 3 else default_card_map

    if not card_map_path.exists():
        raise SystemExit(f"Card map not found: {card_map_path}")

    card_map = load_card_map(card_map_path)

    # Filter cards by set code (IDs are "<number>_<SET>")
    matching_cards = [
        (card_id, info)
        for card_id, info in card_map.items()
        if card_id.upper().endswith(f"_{set_code}")
    ]

    if not matching_cards:
        print(f"Nessuna carta trovata per il set '{set_code}'.")
        return

    # Sort by card name (then subtitle for stability)
    matching_cards.sort(key=lambda item: (item[1]["name"], item[1]["subtitle"]))

    lines: list[str] = []
    for _card_id, info in matching_cards:
        line = format_line(1, info["name"], info["subtitle"])
        lines.append(line)

    output_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Trovate {len(matching_cards)} carte per il set {set_code}")
    print(f"Scritte {len(lines)} righe in {output_path}")


if __name__ == "__main__":
    main()


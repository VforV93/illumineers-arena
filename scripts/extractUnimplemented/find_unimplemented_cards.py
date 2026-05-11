#!/usr/bin/env python3
"""
Utility script to find unimplemented cards from `lista.txt`.

Steps:
- Read `lista.txt` (lines like: "4 Bambi - Ethereal Fawn")
- Remove the initial number and normalize the card name
- Remove duplicates
- Check if each card is already implemented:
  - in `scripts/card-generator/filtered_*_characters.txt`
  - or as a TypeScript card in `server/game/cards`
- Write only unimplemented card names (without the leading number) to `unimplemented_cards.txt`.
"""

from __future__ import annotations

import re
from pathlib import Path
from typing import Iterable, Set, Tuple


def canonical_key(name: str) -> str:
    """
    Build a canonical key from a card name so that different representations
    (printed name, internal name, class/file name) can be matched.

    Strategy:
    - Keep only ASCII letters and digits
    - Lowercase everything

    Examples:
    - "Bambi - Ethereal Fawn"           -> "bambietheralfawn"
    - "bambi_ethereal fawn"            -> "bambietherealfawn"
    - "BambiEtherealFawn"              -> "bambietheralfawn"
    - "Let it Go" / "Let It Go"        -> "letitgo"
    - "A Pirate’s Life" (curly quote)  -> "apirateslife"
    """
    # Strip leading/trailing whitespace first
    name = name.strip()
    if not name:
        return ""
    # Remove everything that is not a letter or digit
    cleaned = re.sub(r"[^A-Za-z0-9]", "", name)
    return cleaned.lower()


def parse_lista_line(line: str) -> Tuple[str | None, str | None]:
    """
    Parse a single line from lista.txt.

    Expected format (but we are tolerant):
        "<number> <card name>"

    Returns:
        (original_name_without_number, canonical_key) or (None, None) if unusable.
    """
    raw = line.strip()
    if not raw:
        return None, None

    # Try to match a leading integer plus whitespace, then the card name
    m = re.match(r"^\s*\d+\s+(.+)$", line)
    if m:
        name = m.group(1).strip()
    else:
        # Fallback: treat the whole line as the card name
        name = raw

    key = canonical_key(name)
    if not key:
        return None, None
    return name, key


def load_implemented_from_card_generator(card_gen_dir: Path) -> Set[str]:
    """
    Load implemented (or already-selected) cards from the card generator filters.

    It looks at all `filtered_*_characters.txt` files in `card_gen_dir` and
    builds canonical keys from those internal names.
    """
    implemented: Set[str] = set()

    if not card_gen_dir.exists():
        # Directory missing – just return empty set
        return implemented

    for path in card_gen_dir.glob("filtered_*_characters.txt"):
        try:
            with path.open("r", encoding="utf-8") as f:
                for line in f:
                    internal = line.strip()
                    if not internal or internal.startswith("#"):
                        continue
                    # Internal names look like "bambi_ethereal fawn" – underscores,
                    # spaces, etc. Our canonical_key handles all of that.
                    key = canonical_key(internal)
                    if key:
                        implemented.add(key)
        except OSError:
            # If a file can't be read, skip it but continue processing others
            continue

    return implemented


def load_implemented_from_ts_cards(cards_dir: Path) -> Set[str]:
    """
    Load implemented cards from the TypeScript card implementations under
    `server/game/cards`.

    It uses the TypeScript filename (without extension) to derive the key.
    Example: "BambiEtherealFawn.ts" -> "bambietheralfawn".
    """
    implemented: Set[str] = set()

    if not cards_dir.exists():
        return implemented

    for ts_file in cards_dir.rglob("*.ts"):
        # Skip index or non-card files if any (defensive; filenames we care
        # about are the actual card classes).
        class_name = ts_file.stem  # e.g. "BambiEtherealFawn"
        key = canonical_key(class_name)
        if key:
            implemented.add(key)

    return implemented


def read_lista(lista_path: Path) -> Iterable[Tuple[str, str]]:
    """
    Read `lista.txt` and yield (name_without_number, canonical_key) pairs,
    already de-duplicated by canonical key (first occurrence wins).
    """
    seen_keys: Set[str] = set()

    with lista_path.open("r", encoding="utf-8") as f:
        for line in f:
            name, key = parse_lista_line(line)
            if not name or not key:
                continue
            if key in seen_keys:
                continue
            seen_keys.add(key)
            yield name, key


def main() -> None:
    script_dir = Path(__file__).parent
    project_root = script_dir.parent.parent  # .../illumineers-arena

    lista_path = script_dir / "lista.txt"
    card_gen_dir = project_root / "scripts" / "card-generator"
    cards_dir = project_root / "server" / "game" / "cards"
    output_path = script_dir / "unimplemented_cards.txt"

    if not lista_path.exists():
        raise SystemExit(f"lista.txt not found at: {lista_path}")

    # Load implemented keys from both sources
    implemented_from_generator = load_implemented_from_card_generator(card_gen_dir)
    implemented_from_ts = load_implemented_from_ts_cards(cards_dir)

    implemented_all = implemented_from_generator | implemented_from_ts

    # Process lista.txt
    unimplemented_names: list[str] = []
    total = 0
    already_implemented = 0

    for name, key in read_lista(lista_path):
        total += 1
        if key in implemented_all:
            already_implemented += 1
            continue
        unimplemented_names.append(name)

    # Write output file with a default quantity "1" before each card name
    with output_path.open("w", encoding="utf-8") as f:
        for name in unimplemented_names:
            f.write(f"1 {name}\n")

    print(f"Read {total} unique card names from lista.txt")
    print(f"Found {already_implemented} already implemented/handled cards")
    print(f"Wrote {len(unimplemented_names)} unimplemented cards to {output_path}")


if __name__ == "__main__":
    main()


#!/usr/bin/env python3
"""
All-in-one script:
  1. List the DigitalOcean Spaces bucket and filter lines with small_foil_mask_ (no _crop)
  2. Extract card_id -> effect mapping
  3. Update _cardMapVariants.json with "effect" field on matching variants

Requirements:
  pip install boto3

Credentials (pick one):
  - Set env vars: DO_SPACES_KEY, DO_SPACES_SECRET
  - Or pass as args: python sync_card_effects.py <access_key> <secret_key>
"""

import json
import os
import re
import sys
from pathlib import Path

try:
    import boto3
    from botocore.client import Config
except ImportError:
    sys.exit("boto3 is required: pip install boto3")

BUCKET = "illumineers-arena-cards"
ENDPOINT = "https://ams3.digitaloceanspaces.com"
REGION = "ams3"

JSON_PATH = Path(__file__).parent.parent.parent / "test" / "json" / "_cardMapVariants.json"

FOIL_PATTERN = re.compile(
    r"cards/[^/]+/([^/]+)/small_foil_mask_([^._]+)\.webp$"
)


def list_foil_keys(access_key: str, secret_key: str) -> list[str]:
    """List all small_foil_mask_ keys (excluding _crop) from the bucket."""
    s3 = boto3.client(
        "s3",
        region_name=REGION,
        endpoint_url=ENDPOINT,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        config=Config(signature_version="s3v4"),
    )

    keys = []
    paginator = s3.get_paginator("list_objects_v2")
    print(f"Listing bucket: {BUCKET} ...")
    for page in paginator.paginate(Bucket=BUCKET):
        for obj in page.get("Contents", []):
            key = obj["Key"]
            if "small_foil_mask_" in key and "_crop" not in key:
                keys.append(key)

    print(f"Found {len(keys)} foil mask file(s) in bucket.")
    return keys


def extract_effects(keys: list[str]) -> dict[str, str]:
    """Return a mapping of card_id -> effect from the list of S3 keys."""
    effects: dict[str, str] = {}
    for key in keys:
        match = FOIL_PATTERN.search(key)
        if match:
            card_id = match.group(1)   # e.g. "105_ARI"
            effect = match.group(2)    # e.g. "silver"
            effects.setdefault(card_id, effect)
    return effects


def update_variants(json_path: Path, effects: dict[str, str]) -> None:
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    updated = 0
    for entry in data:
        for variant in entry.get("variants", []):
            vid = variant.get("id")
            if vid in effects:
                variant["effect"] = effects[vid]
                updated += 1

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
        f.write("\n")

    print(f"Updated {updated} variant(s) in {json_path.name}.")


if __name__ == "__main__":
    if len(sys.argv) == 3:
        access_key, secret_key = sys.argv[1], sys.argv[2]
    else:
        access_key = os.environ.get("DO_SPACES_KEY")
        secret_key = os.environ.get("DO_SPACES_SECRET")
        if not access_key or not secret_key:
            sys.exit(
                "Credentials required.\n"
                "  Set DO_SPACES_KEY and DO_SPACES_SECRET env vars, or pass them as arguments:\n"
                "  python sync_card_effects.py <access_key> <secret_key>"
            )

    if not JSON_PATH.exists():
        sys.exit(f"JSON file not found: {JSON_PATH}")

    keys = list_foil_keys(access_key, secret_key)
    effects = extract_effects(keys)
    print(f"Extracted {len(effects)} unique card effect(s).")
    update_variants(JSON_PATH, effects)

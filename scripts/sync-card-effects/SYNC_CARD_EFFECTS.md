# Sync Card Effects

Updates `_cardMapVariants.json` with foil `effect` values sourced directly from the DigitalOcean Spaces bucket.

## What it does

1. Lists all objects in the `illumineers-arena-cards` bucket
2. Filters keys matching `small_foil_mask_<effect>.webp` (excludes `_crop` variants)
3. Extracts the effect name from the path (e.g. `cards/ARI/105_ARI/small_foil_mask_silver.webp` → `silver`)
4. Adds `"effect": "silver"` to the matching variant in `json/_cardMapVariants.json`

## Requirements

```bash
pip install boto3
```

## Credentials

You need a DigitalOcean Spaces access key and secret. Generate them at:
**DigitalOcean Dashboard → API → Spaces Keys → Generate New Key**

## Usage

**Option 1 — environment variables (recommended)**

```bash
export DO_SPACES_KEY=your_access_key
export DO_SPACES_SECRET=your_secret_key

python3 scripts/sync-card-effects/sync_card_effects.py
```

**Option 2 — inline arguments**

```bash
python3 scripts/sync-card-effects/sync_card_effects.py your_access_key your_secret_key
```

## Output example

```
Listing bucket: illumineers-arena-cards ...
Found 2631 foil mask file(s) in bucket.
Extracted 2623 unique card effect(s).
Updated 409 variant(s) in _cardMapVariants.json.
```

## Result

Each matched variant in `_cardMapVariants.json` gets a new `"effect"` field inserted after `"rarity"`:

```json
{
  "id": "105_ARI",
  "rarity": "super_rare",
  "effect": "silver"
}
```

## Files

| File | Description |
|---|---|
| `scripts/sync-card-effects/sync_card_effects.py` | Main script (S3 → JSON, all-in-one) |
| `test/update_card_effects.py` | Legacy script — reads from a local `bucket_foil_masks.txt` instead of S3 |
| `bucket_foil_masks.txt` | Intermediate txt file used by the legacy script |

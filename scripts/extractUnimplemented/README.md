## Unimplemented Card Extraction Pipeline

This folder contains helper scripts to go from aggregated deck data to generated TypeScript stubs for **unimplemented** cards.

The full flow has three main steps and touches both this folder and `scripts/unimplemented-card-generator`.

---

## 1. Convert decks JSON to `lista.txt`

**Script:** `decks_json_to_lista.py`  
**Default input:** `illumineers-global.decks.json`  
**Mapper:** `test/json/_cardMap.json` (card ID → name / subtitle)  
**Default output:** `lista.txt`

From this folder:

```bash
cd scripts/extractUnimplemented
python3 decks_json_to_lista.py
```

What it does:

- Reads the decks JSON, which is an array of objects like:
  - `{ "_id": "163_AZS", "count": 119 }`
- Uses `_cardMap.json` to resolve each `_id` to:
  - `name` (e.g. `Sail the Azurite Sea`)
  - `subtitle` (may be empty)
- Writes one line per JSON entry to `lista.txt`:
  - With subtitle: `119 Tipo - Growing Son`
  - Without subtitle: `119 Sail the Azurite Sea`

You can override paths via CLI arguments:

```bash
python3 decks_json_to_lista.py path/to/decks.json path/to/lista.txt [path/to/_cardMap.json]
```

---

## 1b. (Optional) Build a `lista_XXX.txt` for a single set

**Script:** `set_to_lista.py`  
**Input:** set code (e.g. `TFC`, `ARI`, ...)  
**Mapper:** `test/json/_cardMap.json`  
**Output:** `lista_<SET>.txt` (e.g. `lista_ARI.txt`)

From this folder:

```bash
cd scripts/extractUnimplemented
python3 set_to_lista.py ARI
```

What it does:

- Reads `_cardMap.json` and filters all cards whose ID belongs to the given set code (IDs look like `<number>_<SET>`).
- Writes one line per card in that set to `lista_<SET>.txt`, in the same lista-style format as `lista.txt`, but with a fixed count `1` per card.

If you want to run the **unimplemented** pipeline (step 2 and 3) for a **single set only**, you can temporarily replace `lista.txt` with the per-set file, e.g.:

```bash
cd scripts/extractUnimplemented
cp lista_ARI.txt lista.txt
python3 find_unimplemented_cards.py
```

This will compute `unimplemented_cards.txt` using only the cards from that set.

---

## 2. Detect unimplemented cards

**Script:** `find_unimplemented_cards.py`  
**Input:** `lista.txt` (from step 1)  
**Outputs:** `unimplemented_cards.txt`

From this folder:

```bash
cd scripts/extractUnimplemented
python3 find_unimplemented_cards.py
```

What it does:

- Parses `lista.txt` lines like:
  - `4 Bambi - Ethereal Fawn`
- Normalizes card names to a **canonical key** (strips spaces, punctuation, case).
- Builds a set of **already implemented** cards from:
  - `scripts/card-generator/filtered_*_characters.txt`
  - existing TypeScript card files under `server/game/cards`
- Writes only **unimplemented** card names (without the leading number) to:
  - `unimplemented_cards.txt` (one card per line, prefixed with `1 `).

Typical console output looks like:

- `Read XXX unique card names from lista.txt`
- `Found YYY already implemented/handled cards`
- `Wrote ZZZ unimplemented cards to unimplemented_cards.txt`

---

## 3. Generate TypeScript stubs for unimplemented cards

**Folder:** `scripts/unimplemented-card-generator`  
**Script:** `generate_unimplemented_card_files.py`  
**Input:** `scripts/extractUnimplemented/unimplemented_cards.txt`  
**Outputs:** TypeScript card files under `server/game/cards/**`

From the project root:

```bash
cd scripts/unimplemented-card-generator
python3 generate_unimplemented_card_files.py
```

What it does:

- Reads `unimplemented_cards.txt` produced in step 2.
- Builds a JSON index from `test/json/Card/*.json` to find, for each title:
  - Card type (`character`, `song`, `action`, `item`, `location`)
  - Set and number (e.g. `10_WHI`, `04_URS`, etc.)
  - Card ID and internal name.
- For each card:
  - Computes a PascalCase class name (e.g. `WebbyVanderquackMysteryEnthusiast`).
  - Chooses the correct base class and folder:
    - `characters`, `songs`, `actions`, `items`, or `locations` under the right set folder.
  - Creates a `.ts` stub in `server/game/cards/<set>/<type>/`.
- Skips cards that already have an implementation.

At the end it prints a summary, for example:

- `Created: 354`
- `Skipped (already existed or failed to write): 0`
- `Missing JSON: 0`
- `Ambiguous title matches: 0`

---

## End-to-end workflow

From the repository root:

```bash
# 1) Build lista.txt from aggregated deck data
cd scripts/extractUnimplemented
python3 decks_json_to_lista.py

# 2) Compute which cards are still unimplemented
python3 find_unimplemented_cards.py

# 3) Generate TypeScript stubs for those unimplemented cards
cd ../unimplemented-card-generator
python3 generate_unimplemented_card_files.py
```

After step 3, newly generated card stubs will be under `server/game/cards/**` and ready to be filled with real implementations.


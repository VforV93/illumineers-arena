# Card File Generator

This script generates TypeScript card implementation files from JSON card data.

## Usage

### From command line arguments:
```bash
python generate_card_files.py "archimedes_exasperated owl" "zero to hero" "zipper_astute decoy"
```

### From stdin (one per line):
```bash
echo -e "archimedes_exasperated owl\nzero to hero" | python generate_card_files.py
```

### From a file:
```bash
cat card_list.txt | python generate_card_files.py
```

## How it works

1. For each internal name provided:
   - Checks if a corresponding JSON file exists in `test/json/Card/`
   - Reads the JSON to extract:
     - Card type (character, song, action, item, location)
     - Set information (number and code)
     - Card ID
   - Converts the internal name to PascalCase for the class name
   - Determines the appropriate base class and folder structure
   - Creates the TypeScript file in the correct location

## Example

Given the internal name `"archimedes_exasperated owl"`:

1. Checks for: `test/json/Card/archimedes_exasperated owl.json`
2. Reads JSON to find:
   - Type: `character`
   - Set: `SSK`, Number: `39`
   - ID: `39_SSK`
3. Generates class name: `ArchimedesExasperatedOwl`
4. Creates file: `server/game/cards/05_SSK/characters/ArchimedesExasperatedOwl.ts`

## Generated File Structure

The generated files follow this template:

```typescript
import { BaseCard } from '../../../core/card/BaseCard';

export default class CardName extends BaseCard {
    protected override getImplementationId () {
        return {
            id: 'XX_SET',
            internalName: 'internal name',
        };
    }
}
```

Where `BaseCard` is replaced with the appropriate class:
- `CharacterCard` for characters
- `SongCard` for songs
- `ActionCard` for actions
- `ItemCard` for items
- `LocationCard` for locations

## Notes

- The script will skip files that already exist
- If a JSON file is not found, the script will report an error and continue with the next card
- The script automatically creates the necessary directory structure if it doesn't exist

---

# Character Card Filter

The `filter_characters.py` script filters character cards by set code based on specific rules.

## Usage

```bash
python filter_characters.py
```

The script will prompt you to enter the set code:
```
Enter set_id.set to filter by (e.g., SSK):
```

## Filtering Rules

The script filters JSON files in `test/json/Card` folder by:
- **Type**: `character`
- **Set**: The set code you provide (set_id.set = your input)

Then applies the following rules:

1. **If keywords is empty**: Keep the JSON only if `rules_text` is empty, `""`, or `undefined`
2. **If keywords is not empty**: Check if `rules_text` has some words all caps locked. If it has all caps words, ignore the file.

## Output

The script:
- Prints a list of cards that passed the filters
- Saves the filtered list to `filtered_{set_code}_characters.txt` (e.g., `filtered_ssk_characters.txt`)
- Shows which cards were filtered out and why

## Example Usage

```bash
# Run the filter (will prompt for set code)
python filter_characters.py
# Enter: SSK

# Use the filtered list to generate TypeScript files
cat filtered_ssk_characters.txt | python generate_card_files.py
```

## Filtering Examples

- ✅ **Passes**: `archimedes_exasperated owl` - Has keywords, no all caps words in rules_text
- ✅ **Passes**: `ludwig von drake_self-proclaimed genius` - Empty keywords, empty rules_text
- ❌ **Filtered**: `daisy duck_donald's date` - Empty keywords, but rules_text contains "BIG PRIZE"
- ❌ **Filtered**: `pete_games referee` - Empty keywords, but rules_text contains "BLOW THE WHISTLE"


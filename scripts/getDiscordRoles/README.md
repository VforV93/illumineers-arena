## Discord Roles Legacy Script

This folder contains `discord_roles_legacy.py`, a small utility script to **fetch and inspect Discord guild roles using a bot token**.

### Requirements

- **Python 3.8+**
- Python package: **`requests`**

Install dependency:

```bash
pip install requests
```

### Environment Variables

You can configure the script using environment variables:

- **`DISCORD_BOT_TOKEN`**: your Discord bot token (required unless passed via CLI).
- **`DISCORD_GUILD_ID`**: default guild (server) ID to query (optional, can be overridden via CLI).

Example:

```bash
export DISCORD_BOT_TOKEN="your_bot_token_here"
export DISCORD_GUILD_ID="123456789012345678"
```

### Running the script

From the project root:

```bash
python scripts/getDiscordRoles/discord_roles_legacy.py
```

Or directly (if executable bit is set):

```bash
./scripts/getDiscordRoles/discord_roles_legacy.py
```

### CLI Options

```bash
python scripts/getDiscordRoles/discord_roles_legacy.py \
  --guild-id 123456789012345678 \
  --bot-token "your_bot_token_here" \
  --output json
```

- **`--guild-id`**: Discord guild (server) ID.
  - Defaults to `DISCORD_GUILD_ID` env var or the hardcoded value in the script.
- **`--bot-token`**: Discord bot token.
  - Defaults to `DISCORD_BOT_TOKEN` env var.
  - **Required** (script exits if not provided via env or CLI).
- **`--output`**: `pretty` (default) or `json`.
  - `pretty`: prints a human-readable table of roles.
  - `json`: prints a JSON object with `roles_fetched`, `role_count`, and `roles`.

### Sample JSON Output

```json
{
  "roles_fetched": true,
  "role_count": 3,
  "roles": [
    {
      "id": "123...",
      "name": "Admin",
      "position": 2,
      "permissions": "8"
    }
  ]
}
```

### Using as a module

You can also import the script from Python code:

```python
from scripts.getDiscordRoles.discord_roles_legacy import fetch_guild_roles_with_fallback

roles, ok = fetch_guild_roles_with_fallback(
    guild_id="123456789012345678",
    bot_token="your_bot_token_here",
)

if ok:
    for role in roles:
        print(role.name, role.id)
```


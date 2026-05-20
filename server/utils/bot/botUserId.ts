/** Stable user id for bot accounts (e.g. `Ursula` → `bot_ursula`). */
export function botUserIdFromUsername(username: string): string {
    const normalized = username.toLowerCase().trim()
        .replace(/\s+/g, '_');
    return `bot_${normalized}`;
}

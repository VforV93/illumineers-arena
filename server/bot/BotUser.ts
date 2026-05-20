import { User } from '../utils/user/User';
import type { IModerationAction } from '../services/MongoDBInterfaces';
import { Role } from '../utils/RoleUtils';
import { mergeStoredPreferencesWithDefaults, type EffectiveUserPreferences } from '../utils/user/defaultUserPreferences';

const BOT_AVATARS: Record<string, string> = {
    Ursula: 'avatar/legendary/59_tfc/avatar.webp',
    Scar: 'avatar/legendary/125_rof/avatar.webp',
    Morph: 'avatar/legendary/81_ink/avatar.webp',
};

function botSlugId(username: string): string {
    const trimmed = username.toLowerCase().trim();
    const normalized = trimmed.replace(/\s+/g, '_');
    return `bot_${normalized}`;
}

export class BotUser extends User {
    public readonly id: string;
    public readonly username: string;
    private readonly _avatar: string;

    public constructor(username = 'Bot') {
        super();
        this.id = botSlugId(username);
        this.username = username;
        this._avatar = BOT_AVATARS[username] ?? 'profile-empty.webp';
    }

    public isAuthenticatedUser(): boolean {
        return true;
    }

    public isDevTestUser(): boolean {
        return false;
    }

    public getId(): string {
        return this.id;
    }

    public getUsername(): string {
        return this.username;
    }

    public getShowWelcomeMessage(): boolean {
        return false;
    }

    public override getPreferences(): EffectiveUserPreferences {
        return mergeStoredPreferencesWithDefaults(
            {
                avatar: this._avatar,
                cardback: 'cardback/default/lorcana.webp',
                background: 'background/default/default.webp',
                sound: {
                    muteAllSound: true,
                    muteCardAndButtonClickSound: true,
                    muteChatSound: true,
                    muteYourTurn: true,
                    muteOpponentFoundSound: true,
                },
            },
            Role.Bot
        );
    }

    public toJSON(): Record<string, any> {
        return {
            id: this.getId(),
            username: this.getUsername(),
            isAuthenticated: this.isAuthenticatedUser(),
            preferences: this.getPreferences(),
        };
    }

    public needsUsernameChange(): boolean {
        return false;
    }

    public getModeration(): IModerationAction | null {
        return null;
    }

    public getRole(): Role {
        return Role.Bot;
    }

    public getCreatedAt(): string {
        return '2026-01-01T00:00:00.000Z';
    }
}

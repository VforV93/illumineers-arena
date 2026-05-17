import { User } from '../../utils/user/User';
import type { IModerationAction } from '../../services/MongoDBInterfaces';
import { Role } from '../../utils/RoleUtils';
import { mergeStoredPreferencesWithDefaults, type EffectiveUserPreferences } from '../../utils/user/defaultUserPreferences';

/**
 * Special user representing Ursula in a DeepTrouble co-op game. Modeled after BotUser
 * but kept separate so its lifecycle, role, and avatar are not confused with the
 * regular 1v1 bot opponents.
 */
export class UrsulaUser extends User {
    public readonly id = 'ursula_deep_trouble';
    public readonly username = 'Ursula';

    public isAuthenticatedUser(): boolean { return true; }
    public isDevTestUser(): boolean { return false; }
    public getId(): string { return this.id; }
    public getUsername(): string { return this.username; }
    public getShowWelcomeMessage(): boolean { return false; }

    public override getPreferences(): EffectiveUserPreferences {
        return mergeStoredPreferencesWithDefaults(
            {
                avatar: 'avatar/legendary/59_tfc/avatar.webp',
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

    public needsUsernameChange(): boolean { return false; }
    public getModeration(): IModerationAction | null { return null; }
    public getRole(): Role { return Role.Bot; }
    public getCreatedAt(): string { return '2026-01-01T00:00:00.000Z'; }
}

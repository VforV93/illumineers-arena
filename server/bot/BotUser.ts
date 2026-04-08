import { User } from '../utils/user/User';
import type { UserPreferences, IModerationAction } from '../services/MongoDBInterfaces';
import { Role } from '../utils/RoleUtils';
import { v4 as uuid } from 'uuid';

const BOT_AVATARS: Record<string, string> = {
    Ursula: 'legendary/profile-18',
    Scar: 'legendary/profile-3',
};

export class BotUser extends User {
    public readonly id: string;
    public readonly username: string;
    private readonly _avatar: string;

    public constructor(username = 'Bot') {
        super();
        this.id = `bot_${uuid().substring(0, 8)}`;
        this.username = username;
        this._avatar = BOT_AVATARS[username] ?? 'common/profile-1';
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

    public getPreferences(): UserPreferences {
        return {
            avatar: this._avatar,
            cardback: null,
            sound: {
                muteAllSound: true,
                muteCardAndButtonClickSound: true,
                muteChatSound: true,
                muteYourTurn: true,
                muteOpponentFoundSound: true,
            }
        };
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
        return Role.Common;
    }

    public getCreatedAt(): string {
        return '2026-01-01T00:00:00.000Z';
    }
}

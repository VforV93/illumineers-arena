import type { UserPreferences, IUserDataEntity, IModerationAction, DiceCustomization } from '../../services/MongoDBInterfaces';
import type { Slot } from '../../cosmetics/CatalogTypes';
import { Role } from '../RoleUtils';
import { mergeStoredPreferencesWithDefaults, type EffectiveUserPreferences } from '../user/defaultUserPreferences';

/**
 * Abstract base User class
 */
export abstract class User {
    /**
     * Checks if the user is authenticated (has an account)
     */
    public abstract isAuthenticatedUser(): boolean;

    /**
     * Checks if the user is a local dev test user
     */
    public abstract isDevTestUser(): boolean;

    /**
     * Gets the user's ID (authenticated user ID)
     */
    public abstract getId(): string;

    /**
     * Gets the user's username
     */
    public abstract getUsername(): string;

    /**
     * Gets a users welcomeMessage status
     */
    public abstract getShowWelcomeMessage(): boolean;

    /**
     * Gets the user's preferences
     */
    public abstract getPreferences(): UserPreferences;

    /**
     * Gets the object representation of the user for sending to the client
     */
    public abstract toJSON(): Record<string, any>;

    public abstract needsUsernameChange(): boolean;

    public abstract getModeration(): IModerationAction | null;

    public abstract getRole(): Role;

    public abstract getCreatedAt(): string;
}

/**
 * Represents an authenticated user with a full account
 */
export class AuthenticatedUser extends User {
    public userData: IUserDataEntity;

    public constructor(userData: IUserDataEntity) {
        super();
        this.userData = userData;
    }

    public isAuthenticatedUser(): boolean {
        return true;
    }

    public isDevTestUser(): boolean {
        return false;
    }

    public getId(): string {
        return this.userData.id;
    }

    public getShowWelcomeMessage(): boolean {
        return this.userData.showWelcomeMessage;
    }

    public getUsername(): string {
        return this.userData.username;
    }

    /**
     * Effective preferences for API and gameplay: defaults, non-empty string fallbacks,
     * merged sound, and role-aware dice via `mergeStoredPreferencesWithDefaults`.
     * Persisted fields only: use `getRawPreferences()` or `userData.preferences`.
     */
    public override getPreferences(): EffectiveUserPreferences {
        return mergeStoredPreferencesWithDefaults(this.userData.preferences, this.getRole());
    }

    /** Mongo-backed `preferences` subdocument as stored (may omit keys). */
    public getRawPreferences(): UserPreferences | undefined {
        return this.userData.preferences;
    }

    public needsUsernameChange(): boolean {
        // undefined = false
        return !!this.userData.needsUsernameChange;
    }

    public getModeration(): IModerationAction | null {
        return this.userData.moderation ?? null;
    }

    public getRole(): Role {
        return this.userData.role ?? Role.Common;
    }

    public getCreatedAt(): string {
        return this.userData.createdAt;
    }

    public setPreferenceField(slot: Slot, value: string | DiceCustomization): void {
        if (!this.userData.preferences) {
            this.userData.preferences = {};
        }
        (this.userData.preferences as Record<string, unknown>)[slot] = value;
    }

    public toJSON(): Record<string, any> {
        return {
            id: this.getId(),
            username: this.getUsername(),
            role: this.getRole(),
            isAuthenticated: this.isAuthenticatedUser(),
            preferences: this.getPreferences(),
        };
    }
}
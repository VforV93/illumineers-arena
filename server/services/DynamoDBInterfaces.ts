export interface IUserDataEntity {
    id: string;
    username: string;
    preferences?: UserPreferences;
    showWelcomeMessage: boolean;
    needsUsernameChange?: boolean;
}

export interface UserPreferences {
    cardback?: string;
}
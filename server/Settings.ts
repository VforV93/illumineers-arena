import type { PhaseName, Role } from './game/core/Constants';

const defaultWindows = {
    setup: true,
    action: true,
    ready: true,
    set: true,
    draw: true,
    // main: true
};

const defaultSettings = {
    optionSettings: {
        autoSingleTarget: true
    },
    avatar: 'common/profile-1',
};

export interface IUser {
    username: string;
    id: string;
    blockList: string[];
    promptedActionWindows: Record<PhaseName, boolean>;
    settings: Partial<{
        optionSettings: Partial<{
            autoSingleTarget: boolean;
        }>;
        avatar: string;
    }>;
    role: Role;
}

export function getUserWithDefaultsSet(user?: Partial<IUser> & Pick<IUser, 'username' | 'id' | 'role'>): IUser | undefined {
    if (!user) {
        return undefined;
    }

    return {
        blockList: [],
        settings: defaultSettings,
        promptedActionWindows: defaultWindows,
        ...user
    };
}

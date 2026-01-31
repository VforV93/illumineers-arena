import type { PhaseName } from './game/core/Constants';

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
    avatar: 0,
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
        avatar: number;
    }>;
    role: string;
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

import type { PhaseName } from './game/core/Constants';

const defaultWindows = {
    ready: true,
    set: true,
    draw: true,
    main: true
};

const defaultSettings = {
    optionSettings: {
        autoSingleTarget: true
    },
};

export interface IUser {
    username: string;
    id: string;
    blockList: string[];
    promptedActionWindows: { [key in PhaseName]: boolean };
    settings: Partial<{
        optionSettings: Partial<{
            autoSingleTarget: boolean;
        }>;
    }>;
}

export function getUserWithDefaultsSet(user?: Partial<IUser> & Pick<IUser, 'username' | 'id'>): IUser | undefined {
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

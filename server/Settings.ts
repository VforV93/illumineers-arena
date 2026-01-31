import type { PhaseName } from './game/core/Constants';
import type { Role } from './utils/RoleUtils';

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
        autoSingleTarget: false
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


interface IUserDefaults {
    id: string;
    username: string;
    avatar: string;
    role: Role;
}

export function getUserWithDefaultsSet(user: IUserDefaults): IUser {
    return {
        id: user.id,
        username: user.username,
        role: user.role,
        settings: {
            ...defaultSettings,
            avatar: user.avatar,
        },
        blockList: [],
        promptedActionWindows: defaultWindows,
    };
}

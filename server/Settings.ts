import type { PhaseName } from './game/core/Constants';
import type { Role } from './utils/RoleUtils';
import { LorcanaGameFormat } from './LorcanaGameFormat';

export const RANKED_ELIGIBLE_FORMATS = [LorcanaGameFormat.Core, LorcanaGameFormat.Infinity];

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
    cardback: '1',
    banner: '1',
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
        cardback: string;
        banner: string;
    }>;
    role: Role;
}


interface IUserDefaults {
    id: string;
    username: string;
    avatar: string;
    cardback: string;
    banner?: string;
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
            cardback: user.cardback,
            banner: user.banner ?? '1',
        },
        blockList: [],
        promptedActionWindows: defaultWindows,
    };
}

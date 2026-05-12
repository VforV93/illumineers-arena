import type { PhaseName } from './game/core/Constants';
import type { Role } from './utils/RoleUtils';
import { LorcanaGameFormat } from './LorcanaGameFormat';
import { diceCustomizationForRole } from './utils/dice/diceCustomization';
import type { DiceCustomization } from './services/MongoDBInterfaces';
import { getDefaultUserPreferences } from './utils/user/defaultUserPreferences';

export const RANKED_ELIGIBLE_FORMATS = [LorcanaGameFormat.Core, LorcanaGameFormat.Infinity];

const defaultWindows = {
    setup: true,
    action: true,
    ready: true,
    set: true,
    draw: true,
    // main: true
};

const cosmeticDefaults = getDefaultUserPreferences();

const defaultSettings = {
    optionSettings: {
        autoSingleTarget: false
    },
    avatar: cosmeticDefaults.avatar,
    cardback: cosmeticDefaults.cardback,
    background: cosmeticDefaults.background,
    dice: cosmeticDefaults.dice,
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
        background: string;
        dice?: DiceCustomization;
    }>;
    role: Role;
}


interface IUserDefaults {
    id: string;
    username: string;
    avatar: string;
    cardback: string;
    background: string;
    role: Role;
    dice?: DiceCustomization;
}

export function getUserWithDefaultsSet(user: IUserDefaults): IUser {
    return {
        id: user.id,
        username: user.username,
        role: user.role,
        settings: {
            ...defaultSettings,
            avatar: user.avatar ?? defaultSettings.avatar,
            cardback: user.cardback ?? defaultSettings.cardback,
            background: user.background ?? defaultSettings.background,
            dice: diceCustomizationForRole(user.dice, user.role),
        },
        blockList: [],
        promptedActionWindows: defaultWindows,
    };
}

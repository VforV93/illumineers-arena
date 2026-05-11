import type { PhaseName } from './game/core/Constants';
import type { Role } from './utils/RoleUtils';
import { LorcanaGameFormat } from './LorcanaGameFormat';
import { DEFAULT_DICE_CUSTOMIZATION } from './utils/dice/diceCustomization';
import type { DiceCustomization } from './services/MongoDBInterfaces';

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
    avatar: 'avatar/common/115_tfc/avatar.webp',
    cardback: 'cardback/default/lorcana.webp',
    background: 'background/default/default.webp',
    dice: DEFAULT_DICE_CUSTOMIZATION,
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
            avatar: user.avatar,
            cardback: user.cardback,
            background: user.background,
            dice: user.dice ?? DEFAULT_DICE_CUSTOMIZATION,
        },
        blockList: [],
        promptedActionWindows: defaultWindows,
    };
}

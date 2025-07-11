import type { Card } from './card/Card';
import type { IButton, IDisplayCard, IDistributeAmongTargetsPromptData, PromptType, SelectCardMode } from './gameSteps/PromptInterfaces';

export interface IPlayerPromptStateProperties {
    buttons?: IButton[];
    menuTitle: string;
    promptUuid: string;
    playerIsNewlyActive?: boolean;
    promptTitle?: string;
    promptType?: PromptType;

    selectCardMode?: SelectCardMode;
    selectOrder?: boolean;
    distributeAmongTargets?: IDistributeAmongTargetsPromptData;
    dropdownListOptions?: string[];
    displayCards?: IDisplayCard[];
    perCardButtons?: IButton[];
    isOpponentEffect?: boolean;

    // not included in the state passed to the FE
    attackTargetingHighlightAttacker?: Card;
}
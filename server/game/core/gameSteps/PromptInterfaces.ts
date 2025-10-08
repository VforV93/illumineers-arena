import type { ISetId } from '../../Interfaces';
import type { AbilityContext } from '../ability/AbilityContext';
import type { Card } from '../card/Card';
import type { BaseCardSelector } from '../cardSelector/BaseCardSelector';
import type { GameSystem } from '../gameSystem/GameSystem';
import type { OngoingEffectSource } from '../ongoingEffect/OngoingEffectSource';
import type { Player } from '../Player';

export enum DisplayCardSelectionState {
    Selectable = 'selectable',
    Selected = 'selected',
    Unselectable = 'unselectable',
    Invalid = 'invalid',
    ViewOnly = 'viewOnly'
}

export enum PromptType {  // TODO: clean this up
    Initiative = 'initiative',
    Ink = 'ink',
    Bag = 'bag',
    ActionWindow = 'actionWindow',
    DisplayCards = 'displayCards',
    // DistributeAmongTargets = 'distributeAmongTargets',
    TriggerWindow = 'triggerWindow',
}

export interface IButton {
    text: string;
    arg: string;
    command?: string;
    disabled?: boolean;
}

export interface IDisplayCard {
    cardUuid: string;
    setId: ISetId;
    internalName: string;
    selectionState: DisplayCardSelectionState;
    displayText?: string;
    selectionOrder?: number;
}

export enum StatefulPromptType {
    MoveDamage = 'moveDamage',
}

export enum SelectCardMode {
    Single = 'single',
    Multiple = 'multiple',
}

export type DistributePromptType = StatefulPromptType.MoveDamage;

export type IStatefulPromptResults = IDistributeAmongTargetsPromptResults;

export interface IPromptPropertiesBase {
    activePromptTitle?: string;
    waitingPromptTitle?: string;
    promptTitle?: string;
}

export interface IDistributeAmongTargetsPromptResults {
    type: DistributePromptType;
    valueDistribution: {
        uuid: string;
        amount: number;
    }[];
}

export interface IDistributeAmongTargetsPromptData {
    type: DistributePromptType;
    amount: number;
    isIndirectDamage: boolean;
    canDistributeLess: boolean;
    canChooseNoTargets: boolean;
    maxTargets?: number;
}

export interface ISelectCardPromptProperties extends IPromptPropertiesBase {
    source: string | OngoingEffectSource;
    isOpponentEffect: boolean;

    availableCards?: Card[];
    buttons?: IButton[];
    cardCondition?: (card: Card, context?: AbilityContext) => boolean;
    context?: AbilityContext;
    hideIfNoLegalTargets?: boolean;
    immediateEffect?: GameSystem;
    mustSelect?: Card[];
    onCancel?: (player: Player) => void;
    onMenuCommand?: (arg: string) => boolean;
    onSelect?: (card: Card | Card[]) => boolean;
    selectCardMode: SelectCardMode;
    selectOrder?: boolean;
    selector: BaseCardSelector<AbilityContext>;
    attackTargetingHighlightAttacker?: Card;
}
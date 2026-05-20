import type Game from '../../Game';
import { OngoingEffectSourceBase } from '../../ongoingEffect/OngoingEffectSource';
import type { Player } from '../../Player';
import type { IPlayerPromptStateProperties } from '../../PlayerPromptState';
import * as Contract from '../../utils/Contract';
import type { SelectCardMode } from '../PromptInterfaces';
import { DisplayCardSelectionState, PromptType, type IDisplayCard, type IDisplayCardPromptPropertiesBase } from '../PromptInterfaces';
import { UiPrompt } from './UiPrompt';

export abstract class DisplayCardPrompt<TProperties extends IDisplayCardPromptPropertiesBase> extends UiPrompt {
    protected readonly properties: TProperties;

    protected readonly choosingPlayer: Player;
    private readonly promptTitle: string;
    private readonly source: OngoingEffectSourceBase;
    private readonly selectCardMode: SelectCardMode;

    public constructor(game: Game, choosingPlayer: Player, properties: TProperties, selectCardMode: SelectCardMode) {
        super(game);

        this.choosingPlayer = choosingPlayer;
        if (typeof properties.source === 'string') {
            properties.source = new OngoingEffectSourceBase(game, properties.source);
        }

        if (!properties.waitingPromptTitle) {
            properties.waitingPromptTitle = this.getDefaultWaitingPromptTitle(properties.source);
        }
        if (!properties.activePromptTitle) {
            properties.activePromptTitle = this.getDefaultActivePromptTitle(properties.source);
        }

        this.source = properties.source;
        this.properties = Object.assign(this.defaultProperties(), properties);

        this.promptTitle = properties.promptTitle || this.source.name;

        this.selectCardMode = selectCardMode;
    }

    protected abstract activePromptDisplayCardInternal(): Partial<IPlayerPromptStateProperties>;
    protected abstract defaultProperties(): Partial<TProperties>;
    protected abstract getDisplayCards(): IDisplayCard[];

    protected getDefaultWaitingPromptTitle(source: OngoingEffectSourceBase) {
        return `Waiting for opponent to use ${source.name}`;
    }

    protected getDefaultActivePromptTitle(source: OngoingEffectSourceBase) {
        return `Choose cards for ${source.name} ability`;
    }

    public override activeCondition(player) {
        return player === this.choosingPlayer;
    }

    public override activePromptInternal() {
        const displayCards = this.getDisplayCards();

        const displayCardStates = new Set(displayCards.map((card) => card.selectionState));
        Contract.assertFalse(
            displayCardStates.has(DisplayCardSelectionState.ViewOnly) && displayCardStates.size > 1,
            `Display prompt cannot "ViewOnly" and other selection states together. States found: ${Array.from(displayCardStates).join(', ')}`
        );

        return {
            menuTitle: this.properties.activePromptTitle,
            promptTitle: this.promptTitle,
            promptUuid: this.uuid,
            selectCardMode: this.selectCardMode,
            displayCards,
            ...this.activePromptDisplayCardInternal(),
            promptType: PromptType.DisplayCards
        };
    }

    public override waitingPrompt() {
        return { menuTitle: this.properties.waitingPromptTitle || 'Waiting for opponent' };
    }
}

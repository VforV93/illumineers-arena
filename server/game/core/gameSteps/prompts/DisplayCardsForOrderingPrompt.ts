import type { Card } from '../../card/Card';
import type Game from '../../Game';
import { OngoingEffectSourceBase } from '../../ongoingEffect/OngoingEffectSource';
import type { Player } from '../../Player';
import type { IPlayerPromptStateProperties } from '../../PlayerPromptState';
import type { IDisplayCardsOrderProperties } from '../PromptInterfaces';
import { DisplayCardSelectionState, PromptType } from '../PromptInterfaces';
import * as Contract from '../../utils/Contract';
import { UiPrompt } from './UiPrompt';

export class DisplayCardsForOrderingPrompt extends UiPrompt {
    private readonly choosingPlayer: Player;
    private readonly displayCards: Card[];
    private readonly orderedCardsHandler: (cards: Card[]) => void;
    private readonly source: OngoingEffectSourceBase;
    private readonly menuTitle: string;
    private readonly promptTitle: string;

    public constructor(game: Game, choosingPlayer: Player, properties: IDisplayCardsOrderProperties) {
        super(game);

        this.choosingPlayer = choosingPlayer;
        this.displayCards = properties.displayCards;
        Contract.assertNotNullLike(properties.orderedCardsHandler);
        this.orderedCardsHandler = properties.orderedCardsHandler;

        if (typeof properties.source === 'string') {
            this.source = new OngoingEffectSourceBase(game, properties.source);
        } else {
            this.source = properties.source;
        }

        this.menuTitle = properties.activePromptTitle ?? 'Choose the order for the remaining cards';
        this.promptTitle = properties.promptTitle ?? this.source.name;
    }

    protected defaultProperties() {
        return {};
    }

    public override activeCondition(player: Player): boolean {
        return player === this.choosingPlayer;
    }

    public override activePromptInternal(_player: Player): IPlayerPromptStateProperties {
        return {
            menuTitle: this.menuTitle,
            promptTitle: this.promptTitle,
            promptUuid: this.uuid,
            promptType: PromptType.OrderCards,
            displayCards: this.displayCards.map((card) => ({
                cardUuid: card.uuid,
                setId: card.setId,
                internalName: card.internalName,
                type: card.type,
                selectionState: DisplayCardSelectionState.ViewOnly,
                ...(card.variant ? { variant: card.variant } : {}),
            })),
        };
    }

    public override waitingPrompt() {
        return { menuTitle: 'Waiting for opponent to order cards' };
    }

    public override menuCommand(_player: Player, arg: string, _uuid: string): boolean {
        const orderedUuids = arg.split(',').filter((id) => id.length > 0);
        const cardsByUuid = new Map<string, Card>(this.displayCards.map((card) => [card.uuid, card]));

        const orderedCards: Card[] = [];
        const placedUuids = new Set<string>();
        for (const cardUuid of orderedUuids) {
            const card = cardsByUuid.get(cardUuid);
            if (card != null && !placedUuids.has(card.uuid)) {
                placedUuids.add(card.uuid);
                orderedCards.push(card);
            }
        }

        // Fall back to original order for any cards not included in the ordering message
        for (const card of this.displayCards) {
            if (!placedUuids.has(card.uuid)) {
                orderedCards.push(card);
            }
        }

        this.orderedCardsHandler(orderedCards);
        this.complete();
        return true;
    }
}

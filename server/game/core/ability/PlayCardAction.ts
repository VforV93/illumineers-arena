import type { IActionTargetResolver } from '../../TargetInterfaces';
import type { Card } from '../card/Card';
import type { CardTypeFilter, SubtypeFilter } from '../Constants';
import type { TargetMode } from '../Constants';
import { CardActionType, CardType } from '../Constants';
import { EffectName, EventName, KeywordName, PhaseName, PlayType, RelativePlayer, ZoneName } from '../Constants';
import type { MoveZoneDestination } from '../Constants';
import type { ICost } from '../cost/ICost';
import type { AbilityContext } from './AbilityContext';
import { PlayerAction } from './PlayerAction';
import { TriggerHandlingMode } from '../event/EventWindow.js';
import { registerStateBase } from '../state/class-decorators';
import * as Helpers from '../utils/Helpers';
import * as Contract from '../utils/Contract';
import { GameEvent } from '../event/GameEvent';
import type Game from '../Game';
import type { Player } from '../Player';
import type { CostAdjuster } from '../cost/CostAdjuster';
import { PlayCardInkCost } from '../../costs/PlayCardInkCost';
import { MetaActionCost } from '../cost/MetaActionCost';
import { SelectCardSystem } from '../../gameSystems/SelectCardSystem';
import { DiscardSpecificCardSystem } from '../../gameSystems/DiscardSpecificCardSystem';
import { cardTypeMatches } from '../utils/EnumHelpers';
import { SingTogetherCardCost } from '../../costs/SingTogetherCardCost';
import { ExertCardCost } from '../../costs/ExertCardCost';

export interface IPlayCardActionPropertiesBase {
    playType: PlayType;
    title?: string;
    triggerHandlingMode?: TriggerHandlingMode;
    costAdjusters?: CostAdjuster | CostAdjuster[];
    targetResolver?: IActionTargetResolver;
    additionalCosts?: ICost[];
    canPlayFromAnyZone?: boolean;
    attachTargetCondition?: (attachTarget: Card, context: AbilityContext) => boolean;

    /** For action/song: move card here instead of discard after resolution (e.g. DeckZoneDestination.DeckBottom) */
    destinationAfterPlay?: MoveZoneDestination;
}

interface IStandardPlayActionProperties extends IPlayCardActionPropertiesBase {
    playType: PlayType.PlayFromHand | PlayType.PlayFromOutOfPlay;
}

export interface IAlternatePlayActionProperties extends IPlayCardActionPropertiesBase {
    alternatePlayActionInkCost: number;
    appendAlternatePlayActionKeywordToTitle?: boolean;
}

export interface IShiftPlayActionProperties extends IAlternatePlayActionProperties {
    playType: PlayType.PlayFromHandShift;
    cardSubtype: SubtypeFilter;
    targetMode: TargetMode.Single;
    discardCardTypeFilter?: CardTypeFilter;
}

export interface IShiftFromOutOfPlayActionProperties extends IAlternatePlayActionProperties {
    playType: PlayType.PlayFromOutOfPlayShift;
    cardSubtype: SubtypeFilter;
    targetMode: TargetMode.Single;
}

export interface ISingPlayActionProperties extends IAlternatePlayActionProperties {
    playType: PlayType.PlayFromHandSing | PlayType.PlayFromHandSingTogether;
    singValue: number;
}

export type IPlayCardActionProperties = IStandardPlayActionProperties | IShiftPlayActionProperties | IShiftFromOutOfPlayActionProperties | ISingPlayActionProperties;

export type PlayCardContext = AbilityContext & { onPlayCardSource: any };

@registerStateBase()
export abstract class PlayCardAction extends PlayerAction {
    public readonly costAdjusters: CostAdjuster[];
    public readonly playType: PlayType;
    public readonly canPlayFromAnyZone: boolean;

    protected readonly playCost: PlayCardInkCost;

    protected readonly createdWithProperties: IPlayCardActionProperties;

    public constructor(game: Game, card: Card, properties: IPlayCardActionProperties) {
        Contract.assertTrue(card.hasCost());

        const propertiesWithDefaults = {
            title: `Play ${card.title}`,
            playType: PlayType.PlayFromHand,
            triggerHandlingMode: TriggerHandlingMode.ResolvesTriggers,
            additionalCosts: [],
            ...properties,
            costAdjusters: Helpers.asArray(properties.costAdjusters)
        };

        let appendToTitle: boolean = null;
        let playCost;

        if (properties.playType === PlayType.PlayFromHandShift) {
            if (properties.discardCardTypeFilter) {
                const immediateEffect = new DiscardSpecificCardSystem({ isCost: true });
                playCost = (
                    new MetaActionCost(new SelectCardSystem({ immediateEffect, ...properties, cardCondition: (selCard: Card) => ((selCard !== card) && (cardTypeMatches(selCard.type, properties.discardCardTypeFilter))), zoneFilter: ZoneName.Hand, controller: RelativePlayer.Self, isCost: true }), 'Choose a card to discard for the Shift')
                );
            } else {
                playCost = new PlayCardInkCost(propertiesWithDefaults.playType, properties.alternatePlayActionInkCost);
            }
            appendToTitle = properties.appendAlternatePlayActionKeywordToTitle;
        } else if (properties.playType === PlayType.PlayFromOutOfPlayShift) {
            playCost = new PlayCardInkCost(propertiesWithDefaults.playType, properties.alternatePlayActionInkCost);
            appendToTitle = properties.appendAlternatePlayActionKeywordToTitle;
        } else if (properties.playType === PlayType.PlayFromHandSing) {
            const songCardCost = card.cost;
            playCost = new ExertCardCost({ controller: RelativePlayer.Self, cardTypeFilter: CardType.Character, cardCondition: (card: Card) => card.isCharacter() && card.canSing() && card.getSingerValue() >= songCardCost });
        } else if (properties.playType === PlayType.PlayFromHandSingTogether) {
            const singTogetherValue = properties.singValue;
            playCost = new SingTogetherCardCost({
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                cardCondition: (card: Card) => card.isCharacter() && card.canSing(),
                multiSelectCardCondition: (card: Card, selectedCards: Card[], context: AbilityContext) => {
                    const totalSingerValue = context.player.getPlayCharacters().reduce(
                        (sum, card) => sum + (card.canSing() ? card.getSingerValue() : 0),
                        0
                    );
                    return totalSingerValue >= singTogetherValue;
                },
                minSingValueRequired: singTogetherValue,
            });
        } else {
            playCost = new PlayCardInkCost(propertiesWithDefaults.playType, card.cost);
        }

        super(
            game,
            card,
            PlayCardAction.getTitle(propertiesWithDefaults.title, propertiesWithDefaults.playType, appendToTitle),
            propertiesWithDefaults.additionalCosts.concat(playCost),
            propertiesWithDefaults.targetResolver,
            propertiesWithDefaults.triggerHandlingMode
        );

        this.playType = propertiesWithDefaults.playType;
        this.playCost = playCost;
        this.costAdjusters = Helpers.asArray(propertiesWithDefaults.costAdjusters);
        this.createdWithProperties = { ...properties };
        this.canPlayFromAnyZone = !!properties.canPlayFromAnyZone;
    }

    // protected usesExploit(context: AbilityContext<ICardWithCostProperty>) {  TODO: change this to isSing?
    //     return this.playCost.usesExploit(context);
    // }

    private static getTitle(title: string, playType: PlayType, appendToTitle: boolean = true): string {
        let updatedTitle = title;

        switch (playType) {
            case PlayType.PlayFromHand:
            case PlayType.PlayFromOutOfPlay:
                break;
            case PlayType.PlayFromHandShift:
            case PlayType.PlayFromOutOfPlayShift:
                updatedTitle = `${title} with Shift`;
                break;
            case PlayType.PlayFromHandSing:
                updatedTitle = `${title} (Sing)`;
                break;
            case PlayType.PlayFromHandSingTogether:
                updatedTitle = `${title} (Sing Together)`;
                break;
            default:
                Contract.fail(`Unknown play type: ${playType}`);
        }

        return updatedTitle;
    }

    public override getActionType(): CardActionType {
        switch (this.playType) {
            case PlayType.PlayFromHandShift:
            case PlayType.PlayFromOutOfPlayShift:
                return CardActionType.PlayWithShift;
            case PlayType.PlayFromHandSing:
                return CardActionType.PlayWithSing;
            case PlayType.PlayFromHandSingTogether:
                return CardActionType.PlayWithSingTogether;
            default:
                return CardActionType.Play;
        }
    }

    public abstract clone(overrideProperties: Partial<IPlayCardActionProperties>): PlayCardAction;

    public override meetsRequirements(context = this.createContext(), ignoredRequirements: string[] = []): string {
        if (
            !ignoredRequirements.includes('phase') &&
            context.game.currentPhase !== PhaseName.Action  //  TODO: make this Main?
        ) {
            return 'phase';  //  make this main?
        }
        if (
            !ignoredRequirements.includes('zone') && !this.canPlayFromAnyZone &&
            !context.player.isCardInPlayableZone(context.source, this.playType)
        ) {
            return 'zone';
        }
        if (
            !ignoredRequirements.includes('cannotTrigger') &&
            !context.source.canPlay(context, this.playType)
        ) {
            return 'cannotTrigger';
        }
        if (
            (PlayType.PlayFromHandShift === this.playType || PlayType.PlayFromOutOfPlayShift === this.playType) &&
            !context.source.hasSomeKeyword(KeywordName.Shift)
        ) {
            return 'shiftKeyword';
        }
        // if (PlayType.Piloting === this.playType && !context.source.hasSomeKeyword(KeywordName.Piloting)) {  TODO: here something for sure about Song
        //     return 'pilotingKeyword';
        // }
        // if (PlayType.Smuggle === this.playType && !context.source.hasSomeKeyword(KeywordName.Smuggle)) {
        //     return 'smuggleKeyword';
        // }
        return super.meetsRequirements(context, ignoredRequirements);
    }

    public override getContextProperties(player: Player, event: any) {
        return {
            ...super.getContextProperties(player, event),
            costAspects: this.card.inkColors,
            playType: this.playType,
        };
    }

    public override isPlayCardAbility(): this is PlayCardAction {
        return true;
    }

    public override getAdjustedCost(context) {
        const inkCost = this.getCosts(context).find((cost) => cost.isInkCost());
        return inkCost ? inkCost.getAdjustedCost(context) : 0;
    }

    public override getCosts(context) {
        const costs = super.getCosts(context);
        if (context.player.hasOngoingEffect(EffectName.AdditionalPlayCost)) {
            const additionalPlayCosts = context.player
                .getOngoingEffectValues(EffectName.AdditionalPlayCost)
                .map((effect) => effect(context))
                // filter out any undefined or null cost
                .filter((cost) => cost);
            return costs.concat(additionalPlayCosts);
        }
        return costs;
    }

    // protected addSmuggleEvent(events: any[], context: PlayCardContext) {  // TODO: add event from a playcardaction :/ ??? Smuggle doesn't exist in Lorcana
    //     if (context.player.drawDeck.length === 0) {
    //         return;
    //     }

    //     Contract.assertTrue(this.card.canBeExerted(), `${this.card.title} cannot be smuggled!`);

    //     const smuggleEvent = resourceCard({
    //         target: context.player.getTopCardOfDeck(),
    //         readyResource: !this.card.exerted,
    //     }).generateEvent(context);

    //     events.push(smuggleEvent);
    // }

    protected generateOnPlayEvent(context: PlayCardContext, additionalProps: any = {}) {
        const handler = () => {
            this.logPlayCardEvent(context);
            if (additionalProps.handler) {
                additionalProps.handler();
            }
        };

        return new GameEvent(EventName.OnCardPlayed, context, {
            player: context.player,
            card: context.source,
            originalZone: context.source.zoneName,
            originallyOnTopOfDeck:
                        context.player && context.player.drawDeck && context.player.drawDeck[0] === context.source,
            onPlayCardSource: context.onPlayCardSource,
            playType: context.playType,
            cardTypeWhenInPlay: this.getCardTypeWhenInPlay(context.source, context.playType),
            costs: context.costs,
            ...additionalProps,
            handler
        });
    }

    /** This is used for overriding a card's type when it hits the board, such as Pilots played as upgrades */
    public getCardTypeWhenInPlay(card: Card, playType: PlayType): CardType {
        return card.type;
    }

    private logPlayCardEvent(context: any): void {
        if (!!context.playType && context.source.isAction()) {
            context.game.clientUIProperties.lastPlayedCard = {
                setId: context.source.cardData.set_id,
                ...(context.source.variant ? { variant: context.source.variant } : {}),
                cardType: context.source.type,
                actionId: `${context.player.id}-${context.player.lastActionId}`,
                playType: context.playType,
                inkColors: context.source.inkColors,
            };
            context.game.addAnimationEvent({
                type: 'PLAY_ACTION',
                payload: {
                    playerId: context.player.id,
                    cardId: context.source.uuid,
                    cardDefinitionId: context.source.internalName ?? context.source.name,
                    inkPaid: this.getAdjustedCost(context),
                    playedAsSong: context.playType === 'playFromHandSing' || context.playType === 'playFromHandSingTogether',
                    singerCardId: context.singer?.uuid,
                },
            });
        } else {
            context.game.clientUIProperties.lastPlayedCard = undefined;
            if (!!context.playType) {
                context.game.addAnimationEvent({
                    type: 'PLAY_CARD',
                    payload: {
                        playerId: context.player.id,
                        cardId: context.source.uuid,
                        cardDefinitionId: context.source.internalName ?? context.source.name,
                        inkPaid: this.getAdjustedCost(context),
                        cardType: context.source.type,
                    },
                });
            }
        }
    }

    public isShiftPlayAction(properties: IPlayCardActionProperties): properties is IShiftPlayActionProperties {
        return properties.playType === PlayType.PlayFromHandShift;
    }

    public isShiftFromOutOfPlayAction(properties: IPlayCardActionProperties): properties is IShiftFromOutOfPlayActionProperties {
        return properties.playType === PlayType.PlayFromOutOfPlayShift;
    }
}

import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import type { MsgArg } from '../core/chat/GameChat';
import { AbilityRestriction, EventName, ZoneName, RelativePlayer, WildcardCardType, GameStateChangeRequired } from '../core/Constants';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import { GameEvent } from '../core/event/GameEvent';
import { type ICardTargetSystemProperties, CardTargetSystem } from '../core/gameSystem/CardTargetSystem';
import * as Contract from '../core/utils/Contract';
import * as ChatHelpers from '../core/chat/ChatHelpers';
import * as Helpers from '../core/utils/Helpers';
import { ReadySystem } from './ReadySystem';

export interface IInkCardProperties extends ICardTargetSystemProperties {
    targetPlayer?: RelativePlayer;
    readyResource?: boolean;
    reduceInkableCards?: boolean;
    isVisible?: boolean;
}

export class InkCardSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IInkCardProperties> {
    public override readonly name = 'resource';
    public override targetTypeFilter = [WildcardCardType.Any];
    public override readonly eventName = EventName.OnCardInked;

    protected override defaultProperties: IInkCardProperties = {
        targetPlayer: RelativePlayer.Self,  // By default this is the target owner player
        readyResource: false,
        reduceInkableCards: false,
        isVisible: false
    };

    public eventHandler(event: any): void {
        // TODO: remove this completely if determined we don't need card snapshots
        // event.cardStateWhenMoved = card.createSnapshot();

        const card = event.card as Card;
        Contract.assertTrue(card.isPlayable());

        card.moveTo(ZoneName.Inkwell);
        event.context.game.addAnimationEvent({
            type: 'INK_CARD',
            payload: {
                playerId: event.inkControllingPlayer.id,
                cardId: event.card.uuid,
            },
        });
        card.inkedThisTurnVisible = event.isVisible;
        if (event.reduceInkableCards) {
            event.player.numInkableCards--;
        }
    }

    public override generatePropertiesFromContext(context, additionalProperties = {}): IInkCardProperties {
        const properties = super.generatePropertiesFromContext(context, additionalProperties);
        if (properties.target) {
            const target = Array.isArray(properties.target) ? properties.target[0] : properties.target;
            if (target?.owner) {
                properties.targetPlayer = target.owner === context.player ? RelativePlayer.Self : RelativePlayer.Opponent;
            }
        }
        return properties;
    }

    public override updateEvent(event: GameEvent, target: any, context: TContext, additionalProperties?: Partial<IInkCardProperties>): void {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        const card = Array.isArray(properties.target) ? properties.target[0] : properties.target;

        const isLeavingPlay = EnumHelpers.isPlay(card.zoneName);
        const inkControllingPlayer = this.getInkControllingPlayer(properties, context);
        const needsReady = properties.readyResource && !inkControllingPlayer.hasRestriction(AbilityRestriction.InkEntersExerted);

        // Set up contingent events for both leaving play and ready resource
        if (isLeavingPlay || needsReady) {
            // We need to generate all contingent events in one generator since it can only be set once
            event.setContingentEventsGenerator(() => {
                const contingentEvents = [];

                // Add leaves play events if the card is leaving play
                if (isLeavingPlay) {
                    const onCardLeavesPlayEvent = new GameEvent(EventName.OnCardLeavesPlay, context, {
                        player: context.player,
                        card
                    });
                    this.addLastKnownInformationToEvent(onCardLeavesPlayEvent, card);
                    contingentEvents.push(onCardLeavesPlayEvent);
                }

                // Add ready event if needed
                if (needsReady) {
                    contingentEvents.push(new ReadySystem({ target: card }).generateEvent(context));
                }

                return contingentEvents;
            });
        }

        super.updateEvent(event, target, context, additionalProperties);
    }

    public override getCostMessage(context: TContext): [string, MsgArg[]] {
        const properties = this.generatePropertiesFromContext(context) as IInkCardProperties;
        return ['putting {0} into inkwell', [this.getTargetMessage(properties.target, context)]];
    }

    public override getEffectMessage(context: TContext): [string, MsgArg[]] {
        const properties = this.generatePropertiesFromContext(context) as IInkCardProperties;
        const card = Array.isArray(properties.target) ? properties.target[0] : properties.target;
        const numberOfTargets = Helpers.asArray(properties.target).length;

        let suffix = '';
        if (properties.readyResource) {
            if (numberOfTargets === 1) {
                suffix = ' and to ready it';
            } else {
                suffix = ' and to ready them';
            }
        }

        if (properties.targetPlayer === RelativePlayer.Self) {
            if (numberOfTargets === 1 && card === context.source) {
                return [`put {0} into their inkwell${suffix}`, [this.getTargetMessage(card, context)]];
            }
            return [`put {0} into their inkwell${suffix}`, [ChatHelpers.pluralize(numberOfTargets, 'a card', 'cards')]];
        }

        if (numberOfTargets === 1 && card === context.source) {
            return [`put {0} into {1}'s inkwell${suffix}`, [this.getTargetMessage(card, context), card.controller.opponent]];
        }
        if (numberOfTargets === 1 && card === context.player.opponent.getTopCardOfDeck()) {
            return [`put the top card of {0}'s deck into their inkwell${suffix}`, [context.player.opponent]];
        }
        const targets = Helpers.asArray(properties.target);
        const fromHiddenZone = targets.some((target) => EnumHelpers.isHiddenFromOpponent(target.zoneName, RelativePlayer.Self));
        const targetMsg = fromHiddenZone ? ChatHelpers.pluralize(numberOfTargets, 'a card', 'cards') : this.getTargetMessage(properties.target, context);
        return [`put {0} into {1}'s inkwell${suffix}`, [targetMsg, context.player.opponent]];
    }

    public override addPropertiesToEvent(event: any, card: Card, context: TContext, additionalProperties?: Partial<IInkCardProperties>): void {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        event.reduceInkableCards = !!properties.reduceInkableCards;
        event.isVisible = !!properties.isVisible;
        super.addPropertiesToEvent(event, card, context, additionalProperties);
        event.inkControllingPlayer = this.getInkControllingPlayer(properties, context);
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<IInkCardProperties> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        const { targetPlayer } = this.generatePropertiesFromContext(context, additionalProperties) as IInkCardProperties;
        const inkControllingPlayer = this.getInkControllingPlayer({ targetPlayer }, context);

        // if the card is already inked by the target player, no game state change will occur
        if (
            mustChangeGameState !== GameStateChangeRequired.None &&
            card.controller === inkControllingPlayer &&
            card.zoneName === ZoneName.Inkwell
        ) {
            return false;
        }

        if (!context.player.isLegalZoneForCardType(card.type, ZoneName.Inkwell)) {
            return false;
        }

        return super.canAffectInternal(card, context);
    }

    private getInkControllingPlayer(properties: IInkCardProperties, context: TContext) {
        return properties.targetPlayer === RelativePlayer.Self ? context.player : context.player.opponent;
    }
}

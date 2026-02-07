import type { AbilityContext } from '../ability/AbilityContext';
import type { Card } from '../card/Card';
import type { CardTypeFilter } from '../Constants';
import { EffectName, EventName, GameStateChangeRequired, WildcardCardType, ZoneName } from '../Constants';
import type { IGameSystemProperties as IGameSystemProperties } from './GameSystem';
import { GameSystem as GameSystem } from './GameSystem';
import { GameEvent } from '../event/GameEvent';
import * as EnumHelpers from '../utils/EnumHelpers';
import * as Helpers from '../utils/Helpers';
import * as Contract from '../utils/Contract';
import type { GameObject } from '../GameObject';
import type { IPlayableCard } from '../card/baseClasses/PlayableCard';
import type { ICharacterCard } from '../card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../IDamageOrDefeatSource';

export interface ICardTargetSystemProperties extends IGameSystemProperties {
    target?: Card | Card[];
}

/**
 * Signature for a method that can override the default behavior for an upgrade attached to a unit leaving the arena (being defeated).
 * Returns `null` if it has no override for the passed upgrade card.
 */
export type AttachedUpgradeOverrideHandler = (card: any, context: AbilityContext) => CardTargetSystem<AbilityContext> | null; // TODO: fix any --> IUpgradeCard

/**
 * Single point for emitting OnCardTarget events. Used by CardTargetResolver, CardTargetSystem,
 * and SelectCardSystem so abilities like Vanish trigger consistently regardless of targeting flow.
 */
export function emitOnCardTargetEvent(
    events: GameEvent[],
    card: Card,
    context: AbilityContext,
    playerChoseTarget?: boolean
): void {
    const targetsFromResolver = Object.values(context.targets || {}).flatMap((t) => Helpers.asArray(t));
    const wasPlayerChosen = playerChoseTarget ?? targetsFromResolver.includes(card);
    events.push(new GameEvent(EventName.OnCardTarget, context, {
        card,
        source: context.source,
        targetingPlayer: context.choosingPlayerOverride || context.player,
        playerChoseTarget: wasPlayerChosen
    }));
}

/**
 * A {@link GameSystem} which targets a card or cards for its effect
 */
// TODO: could we remove the default generic parameter so that all child classes are forced to declare it
export abstract class CardTargetSystem<TContext extends AbilityContext = AbilityContext, TProperties extends ICardTargetSystemProperties = ICardTargetSystemProperties> extends GameSystem<TContext, TProperties> {
    /** The set of card types that can be legally targeted by the system. Defaults to {@link WildcardCardType.Any} unless overriden. */
    protected readonly targetTypeFilter: CardTypeFilter[] = [WildcardCardType.Any];

    protected override isTargetTypeValid(target: GameObject | GameObject[]): boolean {
        for (const targetItem of Helpers.asArray(target)) {
            if (!targetItem.isCard() || !EnumHelpers.cardTypeMatches(targetItem.type, this.targetTypeFilter)) {
                return false;
            }
        }

        return Helpers.asArray(target).length > 0;
    }

    public override queueGenerateEventGameSteps(events: GameEvent[], context: TContext, additionalProperties: Partial<TProperties> = {}): void {
        let { target } = this.generatePropertiesFromContext(context, additionalProperties);
        target = this.processTargets(target, context);
        for (const card of Helpers.asArray(target)) {
            let allCostsPaid = true;
            const additionalCosts = card
                .getOngoingEffectValues(EffectName.UnlessActionCost)
                .filter((properties) => properties.actionName === this.name);

            if (context.player && context.ability && context.ability.targetResolvers && context.ability.targetResolvers.length > 0) {
                // let targetForCost = [card];

                // if (context.targets.challenger && context.targets.duelTarget) {
                //     //duels act weird, we need to handle targeting differently for them to work
                //     let duelTargets = Object.values<BaseCard | Array<BaseCard>>(context.targets).flat();
                //     targetForCost = targetForCost.concat(duelTargets);
                // }

                // targetForCost.forEach((costTarget) => {
                //     const targetingCosts = context.player.getTargetingCost(context.source, costTarget);
                //     //we should only resolve the targeting costs once per card per target, even if it has multiple abilities - so track who we've already paid to target
                //     if (
                //         (!context.costs ||
                //             !context.costs.targetingCostPaid ||
                //             !context.costs.targetingCostPaid.includes(costTarget)) &&
                //         targetingCosts > 0
                //     ) {
                //         if (!context.costs.targetingCostPaid) {
                //             context.costs.targetingCostPaid = [];
                //         }
                //         context.costs.targetingCostPaid.push(costTarget);
                //         let properties = { amount: targetingCosts, target: context.player };
                //         let cost = new LoseFateAction(properties);
                //         if (cost.canAffect(context.player, context)) {
                //             context.game.addMessage(
                //                 '{0} pays {1} fate in order to target {2}',
                //                 context.player,
                //                 targetingCosts,
                //                 costTarget.name
                //             );
                //             cost.resolve(context.player, context);
                //         } else {
                //             context.game.addMessage(
                //                 '{0} cannot pay {1} fate in order to target {2}',
                //                 context.player,
                //                 targetingCosts,
                //                 costTarget.name
                //             );
                //             allCostsPaid = false;
                //         }
                //     }
                // });
            }

            if (additionalCosts.length > 0) {
                for (const properties of additionalCosts) {
                    context.game.queueSimpleStep(() => {
                        let cost = properties.cost;
                        if (typeof cost === 'function') {
                            cost = cost(card);
                        }
                        if (cost.hasLegalTarget(context)) {
                            cost.resolve(card, context);
                            context.game.addMessage(
                                '{0} {1} in order to {2}',
                                card.controller,
                                cost.getEffectMessage(context),
                                this.getEffectMessage(context, additionalProperties)
                            );
                        } else {
                            allCostsPaid = false;
                            context.game.addMessage(
                                '{0} cannot pay the additional cost required to {1}',
                                card.controller,
                                this.getEffectMessage(context, additionalProperties)
                            );
                        }
                    }, 'resolve card targeting costs');
                }
                context.game.queueSimpleStep(() => {
                    if (allCostsPaid) {
                        events.push(this.generateRetargetedEvent(card, context, additionalProperties));
                        this.addOnCardTargetEventIfNeeded(events, card, context);
                    }
                }, 'push card target event if targeting cost paid');
            } else {
                if (allCostsPaid) {
                    events.push(this.generateRetargetedEvent(card, context, additionalProperties));
                    this.addOnCardTargetEventIfNeeded(events, card, context);
                }
            }
        }
    }

    /**
     * Emits OnCardTarget only when targets were NOT chosen via a target resolver.
     * When targets come from target resolvers, CardTargetResolver's CardTargetEventEmitterSystem
     * already emits OnCardTarget, so we skip to avoid duplicates.
     */
    private addOnCardTargetEventIfNeeded(events: GameEvent[], card: Card, context: TContext, playerChoseTarget?: boolean): void {
        const hasTargetResolvers = context.ability?.targetResolvers && context.ability.targetResolvers.length > 0;
        if (!hasTargetResolvers) {
            emitOnCardTargetEvent(events, card, context, playerChoseTarget);
        }
    }

    // override the base class behavior with a version that forces properties.target to be a scalar value
    public override generateEvent(context: TContext, additionalProperties: Partial<TProperties> = {}, addLastKnownInformation: boolean = false): GameEvent {
        const { target } = this.generatePropertiesFromContext(context, additionalProperties);

        Contract.assertNotNullLike(target, 'Attempting to generate card target event with no provided target');

        let nonArrayTarget: any;
        if (Array.isArray(target)) {
            // need to use queueGenerateEventGameSteps for multiple-target scenarios
            Contract.assertTrue(target.length === 1, `CardTargetSystem must have 'target' property with exactly 1 target, instead found ${target.length}`);
            nonArrayTarget = target[0];
        } else {
            Contract.assertNotNullLike(target, 'CardTargetSystem must have non-null \'target\' propery');
            nonArrayTarget = target;
        }

        const event = this.createEvent(nonArrayTarget, context, additionalProperties);
        if (addLastKnownInformation) {
            (event as any).lastKnownInformation = this.buildLastKnownInformation(nonArrayTarget);
        }
        this.updateEvent(event, nonArrayTarget, context, additionalProperties);
        return event;
    }

    public override checkEventCondition(event: any, additionalProperties: Partial<TProperties> = {}): boolean {
        // TODO Migrate game state check to somewhere more universal
        return this.canAffect(event.card, event.context, additionalProperties, GameStateChangeRequired.MustFullyResolve);
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<TProperties> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        // if a unit is pending defeat (damage >= hp but defeat not yet resolved), always return canAffect() = false unless
        // we're the system that is enacting the defeat
        if (card.isCharacter() && card.isInPlay() && card.pendingDefeat) {  // TODO: fix this!!!!
            return false;
        }

        return super.canAffectInternal(card, context, additionalProperties, mustChangeGameState);
    }

    protected override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties: Partial<TProperties> = {}): void {
        super.addPropertiesToEvent(event, card, context, additionalProperties);
        event.card = card;
    }

    public override defaultTargets(context: TContext): Card[] {
        return [context.source];
    }

    protected addLeavesPlayPropertiesToEvent(
        event,
        card: Card,
        context: TContext,
        additionalProperties,
        attachedUpgradeOverrideHandler?: AttachedUpgradeOverrideHandler,
    ): void {
        Contract.assertTrue(card.canBeInPlay() && card.isInPlay(), `Attempting to add leaves play contingent events to card ${card.internalName} but is in zone ${card.zone}`);

        event.setContingentEventsGenerator((event) => {
            const onCardLeavesPlayEvent = new GameEvent(EventName.OnCardLeavesPlay, context, {
                player: context.player,
                card
            });

            this.addLastKnownInformationToEvent(onCardLeavesPlayEvent, card);

            let contingentEvents = [onCardLeavesPlayEvent];

            if (card.isCharacter()) {  // TODO: used this strategy to defeat the shifted character? -> NO! it counts as 1 defeat event
                // add events to defeat any upgrades attached to this card and free any captured units. the events will
                // be added as "contingent events" in the event window, so they'll resolve in the same window but after the primary event
                contingentEvents = contingentEvents.concat(this.buildUnitCleanupContingentEvents(card, context, event, attachedUpgradeOverrideHandler));
            }

            if (card.isUpgrade()) {  // TODO: remove this????
                contingentEvents.push(
                    new GameEvent(
                        EventName.OnUpgradeUnattached,
                        context,
                        {
                            upgradeCard: card,
                            parentCard: null, // card.parentCard,
                        }
                    )
                );
            }

            return contingentEvents;
        });
    }

    protected buildUnitCleanupContingentEvents(card: ICharacterCard, context: TContext, event: any, attachedUpgradeOverrideHandler?: AttachedUpgradeOverrideHandler): any[] {
        const contingentEvents = [];
        // contingentEvents = contingentEvents.concat(this.generateRemoveShiftecCharactersEvents(card, context, event, attachedUpgradeOverrideHandler));  Maybe to remove, I don't have to trigger defeat events for shifted cards, it counts as one
        // contingentEvents = contingentEvents.concat(this.generateRescueEvents(card, context, event));
        return contingentEvents;
    }

    private generateRemoveShiftecCharactersEvents(card: ICharacterCard, context: TContext, event: any, attachedUpgradeOverrideHandler?: AttachedUpgradeOverrideHandler): any[] {
        const removeShiftedCharactersEvents = [];

        for (const shiftedCharacter of card.shiftedCharacterCards) {
            let removeShiftedCharactersEvent: GameEvent = null;

            if (attachedUpgradeOverrideHandler) {
                removeShiftedCharactersEvent = attachedUpgradeOverrideHandler(shiftedCharacter, context)?.generateEvent(context);
            }

            // if no override, the default behavior is to defeat the attachment
            if (!removeShiftedCharactersEvent) {
                removeShiftedCharactersEvent = context.game.actions
                    .frameworkDefeat({ target: shiftedCharacter, defeatSource: DefeatSourceType.FrameworkEffect })
                    .generateEvent(context.game.getFrameworkContext());
            }

            removeShiftedCharactersEvent.order = event.order - 1;
            removeShiftedCharactersEvent.isContingent = true;
            removeShiftedCharactersEvents.push(removeShiftedCharactersEvent);
        }

        return removeShiftedCharactersEvents;
    }

    // private generateRescueEvents(card: IUnitCard, context: TContext, event: any): any[] {
    //     const rescueEvents = [];

    //     for (const captured of card.capturedUnits) {
    //         const rescueEvent = context.game.actions
    //             .rescue({ target: captured })
    //             .generateEvent(context.game.getFrameworkContext());

    //         rescueEvent.order = event.order - 1;

    //         rescueEvent.isContingent = true;
    //         rescueEvents.push(rescueEvent);
    //     }

    //     return rescueEvents;
    // }

    /**
     * Manages special rules for units leaving play, such as leaders or tokens.
     * Should be called as the handler for systems that move a unit out of the arena.
     *
     * @param card Card leaving play
     * @param destination Zone the card is being moved to
     * @param context context
     * @param defaultMoveAction A handler that will move the card to its destination if none of the special cases apply
     */
    protected leavesPlayEventHandler(card: IPlayableCard, destination: ZoneName, context: TContext, defaultMoveAction: () => void): void {
        // Attached upgrades should be unattached before move
        // if (card.isUpgrade()) {
        //     Contract.assertTrue(card.isShifted(), `Attempting to unattach upgrade card ${card} due to leaving play but it is already unattached.`);
        //     card.unattach();
        // }

        // if (card.isToken() && !EnumHelpers.isPlay(destination)) {
        //     // tokens are removed from the game when they leave the arena
        //     card.moveTo(ZoneName.OutsideTheGame);
        // } else {
        //     defaultMoveAction();
        // }

        defaultMoveAction();
    }

    /**
     * Manages side effects for when resources leave the resource zone.
     * Specifically, if the resource is leaving due to a friendly effect, we will ensure that it
     * is exerted before leaving the zone by swapping its ready state with an exerted resource (if available).
     *
     * @param card Resource card leaving play
     * @param context context
     */
    protected leavesResourceZoneEventHandler(card: IPlayableCard, context: TContext): void {
        Contract.assertTrue(card.zoneName === ZoneName.Inkwell);
        if (card.controller !== context.player) {
            return;
        }

        Contract.assertTrue(card.canBeExerted());
        if (!card.exerted) {
            card.controller.swapInkReadyState(card);
        }
    }

    /**
     * You can override this method in case you need to make operations on targets before queuing events
     * (for example you can look MoveCardSystem.ts for shuffleMovedCards part)
     */
    protected processTargets(target: Card | Card[], context: TContext): Card | Card[] {
        return target;
    }
}

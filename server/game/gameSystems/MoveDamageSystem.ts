import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import { CardType, DamageCounterType, KeywordName, RelativePlayer, TargetMode, ZoneName, type CardTypeFilter, type RelativePlayerFilter, type ZoneFilter } from '../core/Constants';
import { StatefulPromptType, SelectCardMode, type DistributePromptType } from '../core/gameSteps/PromptInterfaces';
import type { IDistributeAmongTargetsSystemProperties } from './DistributeAmongTargetsSystem';
import { DistributeAmongTargetsSystem } from './DistributeAmongTargetsSystem';
import { HealSystem } from './HealSystem';
import { DamageCounterSystem } from './DamageCounterSystem';
import * as CardSelectorFactory from '../core/cardSelector/CardSelectorFactory';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import type { GameEvent } from '../core/event/GameEvent';
import { MetaEventName } from '../core/Constants';

export interface IMoveDamageSystemProperties<TContext extends AbilityContext = AbilityContext> extends IDistributeAmongTargetsSystemProperties<TContext> {

    /** Controller filter for the destination card. Defaults to RelativePlayer.Opponent */
    destinationController?: RelativePlayerFilter;

    /** Card type filter for the destination card. Defaults to CardType.Character */
    destinationCardTypeFilter?: CardTypeFilter | CardTypeFilter[];

    /** Zone filter for the destination card. Defaults to ZoneName.Character */
    destinationZoneFilter?: ZoneFilter | ZoneFilter[];

    /** Additional condition for the destination card */
    destinationCardCondition?: (card: Card, context: TContext) => boolean;

    /**
     * Fixed destination card. When set, the destination prompt is skipped and the
     * moved damage is placed on this card directly. Use for "move damage to this
     * character" abilities (e.g. Isabela Madrigal — Perfectly In Control).
     */
    destinationTarget?: Card | ((context: TContext) => Card);
}

/**
 * System for moving damage counters from source character(s) to a destination character.
 * Handles the full two-step flow:
 * 1. Select source character(s) and amount of damage to remove (distribute healing prompt)
 * 2. Select destination character to place damage on (card target prompt)
 *
 * Enforces that the destination must be a DIFFERENT card from the source (same-character exclusion).
 * Gates step 2 on totalDistributed > 0 (no destination prompt if no damage was removed).
 */
export class MoveDamageSystem<TContext extends AbilityContext = AbilityContext> extends DistributeAmongTargetsSystem<TContext, IMoveDamageSystemProperties<TContext>> {
    public override readonly eventName = MetaEventName.DistributeHealing;
    public override readonly name = 'moveDamage';

    public override promptType: DistributePromptType = StatefulPromptType.MoveDamage;

    // Source must have damage > 0 — you can only move damage FROM a damaged character
    protected override defaultProperties: IMoveDamageSystemProperties<TContext> = {
        amountToDistribute: null,
        cardCondition: (card: Card) => card.canBeDamaged() && card.damage > 0,
        canChooseNoTargets: null,
        canDistributeLess: this.canDistributeLessDefault(),
        maxTargets: null,
        maxPerTarget: null,
        destinationController: RelativePlayer.Opponent,
        destinationCardTypeFilter: CardType.Character,
        destinationZoneFilter: ZoneName.Character,
    };

    protected override generateEffectSystem(target: Card = null, amount = 1, properties?): HealSystem {
        return new HealSystem({ target, amount, isRemoving: properties?.isRemoving ?? true });
    }

    protected override canDistributeLessDefault(): boolean {
        return true;
    }

    protected override getDistributedAmountFromEvent(event: any): number {
        return event.damageHealed;
    }

    protected override getDistributionType(): string {
        return 'damage';
    }

    public override hasLegalTarget(context: TContext, additionalProperties: Partial<IMoveDamageSystemProperties<TContext>> = {}): boolean {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        // Get source targets (damaged characters matching source filters)
        const sources = properties.selector.getAllLegalTargets(context);
        if (sources.length === 0) {
            return false;
        }

        // Fixed destination short-circuit: at least one source must differ from the fixed destination
        const fixedDestination = this.resolveFixedDestination(context, properties);
        if (fixedDestination) {
            return sources.some((source) => source !== fixedDestination);
        }

        // Get destination targets
        const destinations = this.getAllLegalDestinationTargets(context, properties);
        if (destinations.length === 0) {
            return false;
        }

        // Check for at least one valid pair where source ≠ destination
        for (const source of sources) {
            for (const dest of destinations) {
                if (source !== dest) {
                    return true;
                }
            }
        }

        return false;
    }

    public override queueGenerateEventGameSteps(events: GameEvent[], context: TContext, additionalProperties: Partial<IMoveDamageSystemProperties<TContext>> = {}): void {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        // Pre-check: verify destination targets exist before showing the source prompt
        const fixedDestination = this.resolveFixedDestination(context, properties);
        if (!fixedDestination) {
            const destinations = this.getAllLegalDestinationTargets(context, properties);
            if (destinations.length === 0) {
                return;
            }
        }

        // Track events length before super adds the distribute event
        const eventsLengthBefore = events.length;

        // Queue the source healing prompt (from DistributeAmongTargetsSystem)
        super.queueGenerateEventGameSteps(events, context, additionalProperties);

        // Queue destination step: runs AFTER the distribute prompt resolves
        context.game.queueSimpleStep(() => {
            const distributeEvent = events[eventsLengthBefore] as any;
            if (!distributeEvent?.individualEvents) {
                return;
            }

            // Use actual damage removed, not requested heal amount (healAmount can exceed current damage).
            // This step runs before the heal window resolves, so prefer min(requested, damage on card);
            // if heals already resolved, damageHealed is authoritative.
            const totalDistributed = distributeEvent.individualEvents.reduce(
                (total: number, healEvent: any) => total + MoveDamageSystem.getActualHealAmountForMoveDamage(healEvent),
                0
            );

            if (totalDistributed <= 0) {
                return;
            }

            // Collect source cards to exclude from destination selection
            const sourceCards = new Set<Card>(
                distributeEvent.individualEvents.map((e: any) => e.card).filter(Boolean)
            );

            // If a fixed destination is provided, place the damage directly without prompting.
            const fixed = this.resolveFixedDestination(context, properties);
            if (fixed) {
                if (sourceCards.has(fixed)) {
                    return;
                }
                const damageEvent = new DamageCounterSystem({
                    target: fixed,
                    type: DamageCounterType.Move,
                    amount: totalDistributed,
                }).generateEvent(context);
                events.push(damageEvent);
                return;
            }

            const choosingPlayer = this.getChoosingPlayerForMoveDamage(context, properties);

            // Build destination selector with source exclusion and Ward check
            const destinationSelector = this.createDestinationSelector(context, properties, sourceCards);

            // Check if there are valid destinations after source exclusion
            if (!destinationSelector.hasEnoughTargets(context)) {
                return;
            }

            // Prompt for destination selection (single-target auto-selection is handled by the prompt system)
            context.game.promptForSelect(choosingPlayer, {
                activePromptTitle: `Move ${totalDistributed} damage counter${totalDistributed > 1 ? 's' : ''} to a character`,
                source: context.source,
                isOpponentEffect: choosingPlayer === context.player.opponent,
                selector: destinationSelector,
                selectCardMode: SelectCardMode.Single,
                onSelect: (card: Card | Card[]) => {
                    const target = Array.isArray(card) ? card[0] : card;
                    const damageEvent = new DamageCounterSystem({
                        target,
                        type: DamageCounterType.Move,
                        amount: totalDistributed,
                    }).generateEvent(context);
                    events.push(damageEvent);
                    return true;
                },
            });
        }, 'MoveDamageSystem: select destination for moved damage');
    }

    private getChoosingPlayerForMoveDamage(context: TContext, properties: IMoveDamageSystemProperties<TContext>) {
        return context.choosingPlayerOverride ||
          (properties.player === RelativePlayer.Opponent ? context.player.opponent : context.player);
    }

    private resolveFixedDestination(context: TContext, properties: IMoveDamageSystemProperties<TContext>): Card | null {
        if (!properties.destinationTarget) {
            return null;
        }
        const dest = typeof properties.destinationTarget === 'function'
            ? properties.destinationTarget(context)
            : properties.destinationTarget;
        return dest ?? null;
    }

    protected override getDestinationNameForPrompt(context: TContext, properties: IMoveDamageSystemProperties<TContext>): string | undefined {
        const fixed = this.resolveFixedDestination(context, properties);
        return fixed?.title;
    }

    private createDestinationSelector(context: TContext, properties: IMoveDamageSystemProperties<TContext>, sourceCards: Set<Card>) {
        const choosingPlayer = this.getChoosingPlayerForMoveDamage(context, properties);
        return CardSelectorFactory.create({
            mode: TargetMode.Single,
            cardTypeFilter: properties.destinationCardTypeFilter ?? CardType.Character,
            controller: properties.destinationController ?? RelativePlayer.Opponent,
            zoneFilter: properties.destinationZoneFilter ?? ZoneName.Character,
            cardCondition: (card: Card, ctx: TContext) => {
                // Exclude source cards (same-character exclusion)
                if (sourceCards.has(card)) {
                    return false;
                }
                // Ward check
                if (
                    card.hasSomeKeyword(KeywordName.Ward) &&
                    EnumHelpers.isPlay(card.zoneName) &&
                    choosingPlayer === card.controller.opponent &&
                    !context.ability?.isAttackAction()
                ) {
                    return false;
                }
                // Custom destination condition
                if (properties.destinationCardCondition && !properties.destinationCardCondition(card, ctx)) {
                    return false;
                }
                return true;
            },
        });
    }

    private getAllLegalDestinationTargets(context: TContext, properties: IMoveDamageSystemProperties<TContext>): Card[] {
        const selector = this.createDestinationSelector(context, properties, new Set());
        return selector.getAllLegalTargets(context);
    }

    /** Amount of damage that will move / did move for one heal sub-event (matches {@link HealSystem} after resolution). */
    private static getActualHealAmountForMoveDamage(healEvent: any): number {
        const requested = healEvent.healAmount ?? 0;
        if (requested <= 0) {
            return 0;
        }
        if (healEvent.isResolved) {
            return healEvent.damageHealed ?? 0;
        }
        const card = healEvent.card as Card | undefined;
        if (!card || !card.isCharacter()) {
            return 0;
        }
        return Math.min(requested, Math.max(0, card.damage));
    }
}

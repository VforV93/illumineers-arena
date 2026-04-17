import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import type { CharacterCard } from '../core/card/CharacterCard';
import { AbilityRestriction, CardType, EventName, type CardTypeFilter } from '../core/Constants';
import type { IFreeMoveCostLocation, IMoveCostDiscount, IMoveCostDiscountProvider } from '../core/cost/MoveToLocationCosts';
import { CardTargetSystem, type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import * as Contract from '../core/utils/Contract';
import * as Helpers from '../core/utils/Helpers';
import type { GameEvent } from '../core/event/GameEvent';

export interface IMoveToLocationProperties<TContext extends AbilityContext = AbilityContext> extends ICardTargetSystemProperties {
    title?: string;
    targetCondition?: (card: Card, context: TContext) => boolean;
    message?: string;
    originalReadyInksCount?: number;

    /** When true, skip the ink-cost check (e.g. for "move for free" abilities). */
    ignoreMoveCost?: boolean;

    /**
     * When set, move these characters to the target location instead of context.source.
     * Target (location) still comes from the resolver or context.
     */
    charactersToMove?: Card | Card[] | ((context: TContext) => Card | Card[]);
}


export class MoveToLocationSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IMoveToLocationProperties> {
    public override readonly name = 'MoveToLocation';
    public override readonly eventName = EventName.OnCharacterMovesToLocation;
    public override readonly costDescription = 'moving {0} into Location';

    protected override readonly targetTypeFilter: CardTypeFilter[] = [CardType.Location, CardType.Character];

    public override queueGenerateEventGameSteps(
        events: GameEvent[],
        context: TContext,
        additionalProperties: Partial<IMoveToLocationProperties<TContext>> = {}
    ): void {
        const props = this.generatePropertiesFromContext(context, additionalProperties);
        const charactersToMove = props.charactersToMove;

        // Custom handling: move a provided list of characters one-by-one to the chosen location.
        if (charactersToMove != null) {
            const location = Helpers.asArray(props.target)[0];
            if (!location?.isLocation?.()) {
                return;
            }

            const characters = Helpers.asArray(
                typeof charactersToMove === 'function' ? charactersToMove(context) : charactersToMove
            ).filter((c) => c?.isCharacter?.());

            // Generate one move event per character, preserving per-character context (source).
            for (const char of characters) {
                const contextCopy = context.copy({ source: char }) as TContext;
                const mergedProps = { ...additionalProperties, ignoreMoveCost: props.ignoreMoveCost ?? true };
                events.push(this.generateRetargetedEvent(location, contextCopy, mergedProps));
            }
            return;
        }

        // Default single-target behaviour.
        super.queueGenerateEventGameSteps(events, context, additionalProperties);
    }

    public override eventHandler(event): void {
        const character = event.fromCharacter;
        const location = event.toLocation;

        Contract.assertTrue(character.isCharacter());
        Contract.assertTrue(location.isLocation());

        (character as CharacterCard).moveToLocation(location);
        event.context.game.addMessage('{0} moves {1} to {2}', event.player, character, location);

        const appliedDiscount = event.context.costs.moveCostDiscount as IMoveCostDiscount | null | undefined;
        if (appliedDiscount) {
            appliedDiscount.markUsed();
        }
        event.context.costs.moveCostDiscount = null;
    }

    public override getEffectMessage(context: TContext): [string, any[]] {
        const { target } = this.generatePropertiesFromContext(context);
        return ['moving {0}', [target]];
    }

    public override canAffectInternal(card: Card, context: TContext): boolean {
        const props = this.generatePropertiesFromContext(context);

        if (!card.isLocation()) {
            return false;
        }
        if (!props.ignoreMoveCost) {
            const isFreeMove = (card as IFreeMoveCostLocation).isMoveFreeForCharacter?.(context, context.source) ?? false;
            if (!isFreeMove) {
                let minInkRequired = card.getMoveCost();
                const discountSource = context.source as IMoveCostDiscountProvider;
                const discount = discountSource.getMoveCostDiscount?.(context, card);
                if (discount) {
                    minInkRequired = Math.max(minInkRequired - discount.amount, 0);
                }
                if ((props.originalReadyInksCount ?? 0) < minInkRequired) {
                    return false;
                }
            }
        }
        if (!super.canAffectInternal(card, context)) {
            return false;
        } else if (context.source.hasRestriction(AbilityRestriction.MoveToLocation, context)) {
            return false;
        } else if (context.player.hasRestriction(AbilityRestriction.MoveToLocation, context)) {
            return false;
        }

        return true;
    }

    public override updateEvent(event: GameEvent, target: any, context: TContext, additionalProperties: any): void {
        this.addLastKnownInformationToEvent(event, context.source);
        super.updateEvent(event, target, context, additionalProperties);
    }

    protected override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties: any): void {
        super.addPropertiesToEvent(event, card, context, additionalProperties);

        event.toLocation = card;
        event.fromCharacter = context.source;
    }
}

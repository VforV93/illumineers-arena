import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import type { CharacterCard } from '../core/card/CharacterCard';
import { AbilityRestriction, CardType, EventName, type CardTypeFilter } from '../core/Constants';
import { CardTargetSystem, type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import * as Contract from '../core/utils/Contract';

export interface IMoveToLocationProperties<TContext extends AbilityContext = AbilityContext> extends ICardTargetSystemProperties {
    title?: string;
    targetCondition?: (card: Card, context: TContext) => boolean;
    message?: string;
    originalReadyInksCount?: number;

    /** When true, skip the ink-cost check (e.g. for "move for free" abilities). */
    ignoreMoveCost?: boolean;
}


export class MoveToLocationSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IMoveToLocationProperties> {
    public override readonly name = 'MoveToLocation';
    public override readonly eventName = EventName.OnCharacterMovesToLocation;
    public override readonly costDescription = 'moving {0} into Location';

    protected override readonly targetTypeFilter: CardTypeFilter[] = [CardType.Location, CardType.Character];

    public override eventHandler(event): void {
        const character = event.fromCharacter;
        const location = event.toLocation;

        Contract.assertTrue(character.isCharacter());
        Contract.assertTrue(location.isLocation());

        (character as CharacterCard).moveToLocation(location);
        event.context.game.addMessage('{0} moves {1} to {2}', event.player, character, location);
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
        if (!props.ignoreMoveCost && (props.originalReadyInksCount ?? 0) < card.getMoveCost()) {
            return false;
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

    protected override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties: any): void {
        super.addPropertiesToEvent(event, card, context, additionalProperties);

        event.toLocation = card;
        event.fromCharacter = context.source;
    }
}

import type { AbilityContext } from '../core/ability/AbilityContext';
import type { ICardWithExertProperty } from '../core/card/baseClasses/PlayableCard';
import type { Card } from '../core/card/Card';
import { AbilityRestriction, EventName, GameStateChangeRequired } from '../core/Constants';
import type { IExertOrReadyProperties } from './ExertOrReadySystem';
import { ExertOrReadySystem } from './ExertOrReadySystem';

export interface IReadySystemProperties extends IExertOrReadyProperties {
    isRegroupPhaseReadyStep?: boolean;
}

export class ReadySystem<TContext extends AbilityContext = AbilityContext> extends ExertOrReadySystem<TContext, IReadySystemProperties> {
    public override readonly name = 'ready';
    public override readonly eventName = EventName.OnCardReadied;
    public override readonly costDescription = 'readying {0}';
    public override readonly effectDescription = 'ready {0}';
    protected override readonly defaultProperties: IReadySystemProperties = {
        isRegroupPhaseReadyStep: false
    };

    public eventHandler(event): void {
        const card = event.card as ICardWithExertProperty;
        if (!card.exerted) {
            event.cancel();
            return;
        }
        event.card.ready();
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<IReadySystemProperties> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        if (!super.canAffectInternal(card, context)) {
            return false;
        }

        const { isCost } = this.generatePropertiesFromContext(context);

        // When paying as a cost, the card must be exerted (you ready it to pay). Per Lorcana rules, when not a cost, already-ready characters are still legal targets.
        if (isCost && !(card as ICardWithExertProperty).exerted) {
            return false;
        }

        if (card.hasRestriction(AbilityRestriction.Ready)) {
            return false;
        }

        return true;
    }
}

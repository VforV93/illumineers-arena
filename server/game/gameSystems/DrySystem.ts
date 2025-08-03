import type { AbilityContext } from '../core/ability/AbilityContext';
import type { ICardWithExertProperty } from '../core/card/baseClasses/PlayableCard';
import type { Card } from '../core/card/Card';
import { AbilityRestriction, EventName, GameStateChangeRequired } from '../core/Constants';
import type { IExhaustOrReadyProperties } from './ExhaustOrReadySystem';
import { ExhaustOrReadySystem } from './ExhaustOrReadySystem';

export interface IDrySystemProperties extends IExhaustOrReadyProperties {
    isSetPhaseDryStep?: boolean;
}

export class DrySystem<TContext extends AbilityContext = AbilityContext> extends ExhaustOrReadySystem<TContext, IDrySystemProperties> {
    public override readonly name = 'dry';
    public override readonly eventName = EventName.OnCardReadied;
    public override readonly costDescription = 'drying {0}';
    public override readonly effectDescription = 'dry {0}';
    protected override readonly defaultProperties: IDrySystemProperties = {
        isSetPhaseDryStep: false
    };

    public eventHandler(event): void {
        event.card.dry();
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<IDrySystemProperties> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        if (!super.canAffectInternal(card, context)) {
            return false;
        }

        const { isCost } = this.generatePropertiesFromContext(context);

        // can safely cast here b/c the type was checked in super.canAffectInternal
        if ((isCost || mustChangeGameState !== GameStateChangeRequired.None) && !(card as ICardWithExertProperty).freshInk) {
            return false;
        }

        if (card.hasRestriction(AbilityRestriction.Dry)) {
            return false;
        }

        return true;
    }
}

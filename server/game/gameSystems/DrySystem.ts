import type { AbilityContext } from '../core/ability/AbilityContext';
import type { ICardWithExertProperty } from '../core/card/baseClasses/PlayableCard';
import type { Card } from '../core/card/Card';
import { AbilityRestriction, CardType, EventName, GameStateChangeRequired, ZoneName } from '../core/Constants';
import { CardTargetSystem } from '../core/gameSystem/CardTargetSystem';
import type { IExhaustOrReadyProperties } from './ExhaustOrReadySystem';
import * as EnumHelpers from '../core/utils/EnumHelpers';

export interface IDrySystemProperties extends IExhaustOrReadyProperties {
    isSetPhaseDryStep?: boolean;
}

export class DrySystem<TContext extends AbilityContext = AbilityContext, TProperties extends IDrySystemProperties = IDrySystemProperties> extends CardTargetSystem<TContext, TProperties> {
    public override readonly name = 'dry';
    public override readonly eventName = EventName.OnCardDried;
    public override readonly costDescription = 'drying {0}';
    public override readonly effectDescription = 'dry {0}';
    protected override readonly targetTypeFilter = [CardType.Character];
    protected override readonly defaultProperties: IDrySystemProperties = {
        isSetPhaseDryStep: false
    };

    public eventHandler(event): void {
        event.card.dry();
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<TProperties> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        if (
            !EnumHelpers.isPlay(card.zoneName) &&
            card.zoneName !== ZoneName.Inkwell
        ) {
            return false;
        }

        if (!card.canBeDried()) {
            return false;
        }

        const { isCost } = this.generatePropertiesFromContext(context);

        if ((isCost || mustChangeGameState !== GameStateChangeRequired.None) && !(card as ICardWithExertProperty).freshInk) {
            return false;
        }

        if (card.hasRestriction(AbilityRestriction.Dry)) {
            return false;
        }

        return super.canAffectInternal(card, context);
    }
}

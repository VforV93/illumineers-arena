import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import { EventName } from '../core/Constants';
import type { ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import { CardTargetSystem } from '../core/gameSystem/CardTargetSystem';


export interface IBoostProperties extends ICardTargetSystemProperties {
    cardToPutUnder?: Card;
}

export class PutCardUnderSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IBoostProperties> {
    public override readonly name = 'putCardUnder';
    public override readonly eventName = EventName.OnPutCardUnder;
    public override readonly costDescription = 'putting {0} under {1}';
    public override readonly effectDescription = 'put {0} under {1}';

    public override eventHandler(event, additionalProperties: Partial<IBoostProperties>): void {
        const cardToPutUnder = event.cardToPutUnder;
        cardToPutUnder.addCardUnder(event.card);
    }

    public override getEffectMessage(context: TContext): [string, any[]] {
        const { target } = this.generatePropertiesFromContext(context);
        return ['put a card under {0}', [target]];
    }

    protected override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties: Partial<IBoostProperties>): void {
        const { cardToPutUnder } = this.generatePropertiesFromContext(context, additionalProperties);
        super.addPropertiesToEvent(event, card, context, additionalProperties);
        event.cardToPutUnder = cardToPutUnder || context.player.drawDeck[0];
    }
}
import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import type { MsgArg } from '../core/chat/GameChat';
import { EventName } from '../core/Constants';
import type { ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import { CardTargetSystem } from '../core/gameSystem/CardTargetSystem';


export interface IPutCardUnderProperties extends ICardTargetSystemProperties {
    cardToPutUnder?: Card;
}

export class PutCardUnderSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IPutCardUnderProperties> {
    public override readonly name = 'putCardUnder';
    public override readonly eventName = EventName.OnPutCardUnder;
    public override readonly costDescription = 'putting {0} under {1}';
    public override readonly effectDescription = 'put {0} under {1}';

    public override eventHandler(event, _additionalProperties: Partial<IPutCardUnderProperties>): void {
        void _additionalProperties;

        const cardToPutUnder = event.cardToPutUnder;
        if (!cardToPutUnder) {
            return;
        }

        cardToPutUnder.addCardUnder(event.card);
    }

    public override getEffectMessage(context: TContext): [string, MsgArg[]] {
        const { target } = this.generatePropertiesFromContext(context);
        return ['put a card under {0}', [target]];
    }

    protected override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties: Partial<IPutCardUnderProperties>): void {
        const { cardToPutUnder } = this.generatePropertiesFromContext(context, additionalProperties);
        super.addPropertiesToEvent(event, card, context, additionalProperties);
        event.cardToPutUnder = cardToPutUnder || context.player.getTopCardOfDeck();
    }
}
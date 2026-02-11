import type { AbilityContext } from '../core/ability/AbilityContext';
import { InitializeCardStateOption, type Card } from '../core/card/Card';
import type { MsgArg } from '../core/chat/GameChat';
import { EventName } from '../core/Constants';
import type { ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import { CardTargetSystem } from '../core/gameSystem/CardTargetSystem';
import * as Helpers from '../core/utils/Helpers';


export interface IPutCardUnderProperties extends ICardTargetSystemProperties {
    cardToPutUnder?: Card;

    /** Whether the card is placed facedown. Defaults to true. Set to false for faceup cards under. */
    facedown?: boolean;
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

        const facedown = event.facedown ?? true;
        cardToPutUnder.addCardUnder(event.card, InitializeCardStateOption.Initialize, facedown);
    }

    public override getEffectMessage(context: TContext): [string, MsgArg[]] {
        const { target } = this.generatePropertiesFromContext(context);
        return ['put a card under {0}', [target]];
    }

    protected override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties: Partial<IPutCardUnderProperties>): void {
        const { cardToPutUnder, target } = this.generatePropertiesFromContext(context, additionalProperties);
        super.addPropertiesToEvent(event, card, context, additionalProperties);

        let resolvedCardToPutUnder = cardToPutUnder;
        if (!resolvedCardToPutUnder) {
            const processedTargets = this.processTargets(target, context);
            const targetsArray = Helpers.asArray(processedTargets);
            const targetIndex = targetsArray.indexOf(card);

            if (targetIndex >= 0) {
                resolvedCardToPutUnder = context.player.drawDeck[targetIndex] ?? null;
            }
        }

        event.cardToPutUnder = resolvedCardToPutUnder || context.player.getTopCardOfDeck();
        event.facedown = additionalProperties.facedown ?? true;
    }
}
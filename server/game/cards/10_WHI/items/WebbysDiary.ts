import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class WebbysDiary extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '31_WHI',
            internalName: 'webby\'s diary',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[LATEST ENTRY] Whenever you put a card under one of your characters or locations, you may pay 1 to draw a card.',
            when: {
                onPutCardUnder: (event, context) =>
                    (event.card.isCharacter() || event.card.isLocation()) &&
                    event.card.controller === context.source.owner
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.payInkCost((context) => ({
                target: context.player,
                amount: 1
            })),
            ifYouDo: {
                title: 'Draw a card.',
                immediateEffect: AbilityHelper.immediateEffects.draw()
            }
        });
    }
}

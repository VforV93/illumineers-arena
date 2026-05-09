import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: TRAINING Whenever you play a character with 4 or more {S}, you may pay 1 to draw a card.
// flavor_text: Personally endorsed by Hercules himself!

export default class WeightSet extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '204_ROF',
            internalName: 'weight set',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[TRAINING] Whenever you play a character with 4 or more <STRENGTH>, you may pay 1 <INK_COST> to draw a card.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isCharacter() &&
                    event.card.controller === context.source.controller &&
                    event.card.getStrength() >= 4,
            },
            immediateEffect: AbilityHelper.immediateEffects.payInkCost((context) => ({
                target: context.player,
                amount: 1,
            })),
            ifYouDo: () => ({
                title: 'Draw a card.',
                immediateEffect: AbilityHelper.immediateEffects.draw(),
            }),
        });
    }
}

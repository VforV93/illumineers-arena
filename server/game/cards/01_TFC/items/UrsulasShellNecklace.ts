import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: NOW, SING! Whenever you play a song, you may pay 1 <INK_COST> to draw a card.
export default class UrsulasShellNecklace extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '34_TFC',
            internalName: 'ursula\'s shell necklace',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[NOW, SING!] Whenever you play a song, you may pay 1 <INK_COST> to draw a card.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller && event.card.isSong(),
            },
            immediateEffect: AbilityHelper.immediateEffects.payInkCost((context) => ({
                target: context.player,
                amount: 1,
            })),
            ifYouDo: {
                title: 'Draw a card.',
                immediateEffect: AbilityHelper.immediateEffects.draw(),
            },
        });
    }
}

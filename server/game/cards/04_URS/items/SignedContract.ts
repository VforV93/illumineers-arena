import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: FINE PRINT Whenever an opponent plays a song, you may draw a card.
export default class SignedContract extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '99_URS',
            internalName: 'signed contract',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[FINE PRINT] Whenever an opponent plays a song, you may draw a card.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isSong() && event.player === context.source.owner.opponent,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}

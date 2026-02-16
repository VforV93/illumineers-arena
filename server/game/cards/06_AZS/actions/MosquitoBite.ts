import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, DamageCounterType, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Put 1 damage counter on chosen character.
// flavor_text: Don't move. A mosquito has chosen me as her perch. She's so... beautiful.

export default class MosquitoBite extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '96_AZS',
            internalName: 'mosquito bite',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Put 1 damage counter on chosen character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.damageCounter({
                    type: DamageCounterType.Add,
                    amount: 1
                })
            }
        });
    }
}

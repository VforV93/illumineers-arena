import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: QUICK SHOT , 2 — Deal 1 damage to chosen character.
// flavor_text: You don't have to say 'pew pew' when you use it, but it doesn't hurt. —Lilo, galactic hero

export default class PlasmaBlaster extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '204_TFC',
            internalName: 'plasma blaster',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[QUICK SHOT] <EXERT>, 2 <INK_COST> — Deal 1 damage to chosen character.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            }),
        });
    }
}

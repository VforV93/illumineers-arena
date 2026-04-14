import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: MYSTICAL PETALS <EXERT>, 2 <INK_COST> — Move 1 damage counter from chosen character to chosen opposing character.
export default class RoseLantern extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '65_URS',
            internalName: 'rose lantern',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[MYSTICAL PETALS] <EXERT>, 2 <INK_COST> — Move 1 damage counter from chosen character to chosen opposing character.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            immediateEffect: AbilityHelper.immediateEffects.moveDamage({
                amountToDistribute: 1,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
            }),
        });
    }
}

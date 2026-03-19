import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class GalacticCommunicator extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '99_AZS',
            internalName: 'galactic communicator',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[RESOURCE ALLOCATION] <EXERT>, 1 <INK_COST>, Banish this item — Return chosen character with 2 <STRENGTH> or less to their player\'s hand.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
                AbilityHelper.costs.defeatSelf(),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}

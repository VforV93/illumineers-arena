import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \The Claw Chooses\ {E}, 2 {I}, Banish one of your characters — Return chosen opposing character to their player's hand.

export default class TheClaw extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '99_WIL',
            internalName: 'the claw',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[The Claw Chooses] <EXERT>, 2 <INK_COST>, Banish one of your characters — Return chosen opposing character to their player\'s hand.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
                AbilityHelper.costs.defeat({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Character,
                }),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}

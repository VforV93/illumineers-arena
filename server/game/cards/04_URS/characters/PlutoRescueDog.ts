import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TO THE RESCUE When you play this character, you may remove up to 3 damage from one of your characters.
export default class PlutoRescueDog extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '20_URS',
            internalName: 'pluto_rescue dog',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[TO THE RESCUE] When you play this character, you may remove up to 3 damage from one of your characters.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 3,
                canDistributeLess: true,
                canChooseNoTargets: true,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                maxTargets: 1,
                isRemoving: true,
            }),
        });
    }
}

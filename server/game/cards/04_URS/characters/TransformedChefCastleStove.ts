import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: A CULINARY MASTERPIECE When you play this character, remove up to 2 damage from chosen character.
// flavor_text: A good, hot meal will set you right as rain. —Mrs. Potts

export default class TransformedChefCastleStove extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '157_URS',
            internalName: 'transformed chef_castle stove',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[A CULINARY MASTERPIECE] When you play this character, remove up to 2 damage from chosen character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.heal((context) => ({
                    target: context.target,
                    amount: 2,
                    isRemoving: true,
                })),
            },
        });
    }
}

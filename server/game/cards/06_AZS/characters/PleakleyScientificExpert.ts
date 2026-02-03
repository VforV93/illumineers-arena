import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PleakleyScientificExpert extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '144_AZS',
            internalName: 'pleakley_scientific expert'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[REPORTING FOR DUTY] When you play this character, put chosen character of yours into your inkwell facedown and exerted.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            }
        });
    }
}

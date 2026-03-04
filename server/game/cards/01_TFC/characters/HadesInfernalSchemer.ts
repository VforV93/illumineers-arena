import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class HadesInfernalSchemer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '147_TFC',
            internalName: 'hades_infernal schemer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[IS THERE A DOWNSIDE TO THIS?] When you play this character, you may put chosen opposing character into their player\'s inkwell facedown.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            }
        });
    }
}
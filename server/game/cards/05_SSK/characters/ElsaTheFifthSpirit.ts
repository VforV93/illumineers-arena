import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ElsaTheFifthSpirit extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '48_SSK',
            internalName: 'elsa_the fifth spirit',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CRYSTALLIZE] When you play this character, exert chosen opposing character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert()
            }
        });
    }
}



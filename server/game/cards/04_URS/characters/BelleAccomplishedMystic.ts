import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BelleAccomplishedMystic extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '36_URS',
            internalName: 'belle_accomplished mystic',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ENHANCED HEALING] When you play this character, move up to 3 damage counters from chosen character to chosen opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.moveDamage({
                amountToDistribute: 3,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
            }),
        });
    }
}

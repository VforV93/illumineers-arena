import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BelleUntrainedMystic extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '37_URS',
            internalName: 'belle_untrained mystic',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HERE NOW, DON\'T DO THAT] When you play this character, move up to 1 damage counter from chosen character to chosen opposing character.',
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

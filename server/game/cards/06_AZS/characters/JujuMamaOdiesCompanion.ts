import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JujuMamaOdiesCompanion extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '41_AZS',
            internalName: 'juju_mama odie\'s companion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[BEES\' KNEES] When you play this character, move 1 damage counter from chosen character to chosen opposing character.',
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

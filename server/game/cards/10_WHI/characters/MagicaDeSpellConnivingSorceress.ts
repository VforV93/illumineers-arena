import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { StandardTriggeredAbilityType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MagicaDeSpellConnivingSorceress extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '54_WHI',
            internalName: 'magica de spell_conniving sorceress',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SHADOW\'S GRASP] When you play this character, if you used Shift to play her, you may draw 4 cards.',
            when: {
                [StandardTriggeredAbilityType.WhenPlayedUsingShift]: true
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 4 })
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DaisyDuckParanormalInvestigator extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '154_WHI',
            internalName: 'daisy duck_paranormal investigator',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[STRANGE HAPPENINGS] While this character is exerted, cards enter opponents\' inkwells exerted.',
            condition: (context) => context.source.exerted === true,
            targetController: RelativePlayer.Opponent,
            ongoingEffect: AbilityHelper.ongoingEffects.playerCannot(AbilityRestriction.InkEntersExerted),
        });
    }
}

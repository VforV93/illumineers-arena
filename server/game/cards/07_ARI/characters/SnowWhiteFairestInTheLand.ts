import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HIDDEN AWAY This character can't be challenged.
// flavor_text: A true heart can thwart many an evil scheme.

export default class SnowWhiteFairestInTheLand extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '33_ARI',
            internalName: 'snow white_fairest in the land',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[HIDDEN AWAY] This character can\'t be challenged.',
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.BeAttacked
            })
        });
    }
}

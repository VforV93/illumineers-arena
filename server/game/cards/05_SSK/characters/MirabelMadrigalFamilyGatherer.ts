// rules_text: NOT WITHOUT MY FAMILY You can't play this character unless you have 5 or more characters in play.

import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MirabelMadrigalFamilyGatherer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '14_SSK',
            internalName: 'mirabel madrigal_family gatherer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addPlayRestrictionAbility({
            title: 'You can\'t play this character unless you have 5 or more characters in play.',
            restrictedActionCondition: (context) => context.player.getPlayCharacters().length < 5,
        });
    }
}

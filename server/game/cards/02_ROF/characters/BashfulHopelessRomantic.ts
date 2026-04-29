import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: OH, GOSH! This character can't quest unless you have another Seven Dwarfs character in play.
// flavor_text: Life is sweeter with friends.

export default class BashfulHopelessRomantic extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '1_ROF',
            internalName: 'bashful_hopeless romantic',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[OH, GOSH!] This character can\'t quest unless you have another Seven Dwarfs character in play.',
            condition: (context) =>
                !context.source.controller.getPlayCharacters({
                    condition: (card) =>
                        card !== context.source &&
                        card.hasSomeSubtype(Subtype.Seven_Dwarfs),
                }).length,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
        });
    }
}

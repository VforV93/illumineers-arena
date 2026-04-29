import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SKIP THE DRAMA, STAY WITH MAMA While this character is exerted, opposing characters can't quest.
// flavor_text: Great. Now <I'm> the bad guy.

export default class MotherGothelSelfishManipulator extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '90_TFC',
            internalName: 'mother gothel_selfish manipulator',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SKIP THE DRAMA, STAY WITH MAMA] While this character is exerted, opposing characters can\'t quest.',
            condition: (context) => context.source.exerted === true,
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller.opponent &&
                card.zoneName === ZoneName.Character,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
        });
    }
}

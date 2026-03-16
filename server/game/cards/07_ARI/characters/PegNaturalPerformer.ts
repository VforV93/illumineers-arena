import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CAPTIVE AUDIENCE — If you have 3 or more other characters in play, draw a card.
// flavor_text: She was born to be a star no matter where she performed.

export default class PegNaturalPerformer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '7_ARI',
            internalName: 'peg_natural performer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[CAPTIVE AUDIENCE] <EXERT> — If you have 3 or more other characters in play, draw a card.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.player.getPlayCharacters({
                        condition: (card) => card !== context.source
                    }).length >= 3,
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}

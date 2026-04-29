import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) THAT STILL, SMALL VOICE When you play this character, if you have a character named Pinocchio in play, you may draw a card.
// flavor_text: Say, that's pretty swell.

export default class JiminyCricketPinocchioSConscience extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '44_ROF',
            internalName: 'jiminy cricket_pinocchio\'s conscience',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[THAT STILL, SMALL VOICE] When you play this character, if you have a character named Pinocchio in play, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.hasCardInPlayWithTitle('Pinocchio', CardType.Character),
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 6 (You may pay 6 to play this on top of one of your characters named Scar.) ROUSING SPEECH When you play this character, ready your characters with cost 3 or less. They can't quest for the rest of this turn.
// flavor_text: The time has come to take what is ours!

export default class ScarShamelessFirebrand extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '123_TFC',
            internalName: 'scar_shameless firebrand',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ROUSING SPEECH] When you play this character, ready your characters with cost 3 or less. They can\'t quest for the rest of this turn.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.ready((context) => ({
                    target: context.player.getPlayCharacters({
                        condition: (card) => card.hasCost() && card.cost <= 3,
                    }),
                })),
                AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.player.getPlayCharacters({
                        condition: (card) => card.hasCost() && card.cost <= 3,
                    }),
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                })),
            ]),
        });
    }
}

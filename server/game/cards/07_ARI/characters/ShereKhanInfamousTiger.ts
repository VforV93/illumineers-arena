import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WHAT A PITY When you play this character, discard your hand.
// flavor_text: He'd be the first to tell you he's as magnificent as he is deadly.

export default class ShereKhanInfamousTiger extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '92_ARI',
            internalName: 'shere khan_infamous tiger',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WHAT A PITY] When you play this character, discard your hand.',
            immediateEffect: AbilityHelper.immediateEffects.discardEntireHand((context) => ({
                target: context.player
            }))
        });
    }
}

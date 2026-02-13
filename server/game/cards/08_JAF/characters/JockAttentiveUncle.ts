import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: VOICE OF EXPERIENCE When you play this character, if you have 3 or more other characters in play, gain 2 lore.
// flavor_text: Settle in, ye wee pups, and let Uncle Jock tell ye a story about some Illumineers and a mad adventure...

export default class JockAttentiveUncle extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '112_JAF',
            internalName: 'jock_attentive uncle',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[VOICE OF EXPERIENCE] When you play this character, if you have 3 or more other characters in play, gain 2 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters().filter((card) => card !== context.source).length >= 3,
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}

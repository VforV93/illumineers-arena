import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \This Is My Jam\ When you play this character, if there's a song card in your discard, gain 1 lore.
// flavor_text: "I was born to do this."

export default class PriyaMangalSeriousMusicLover extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '8_ATV',
            internalName: 'priya mangal_serious music lover',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[This Is My Jam] When you play this character, if there\'s a song card in your discard, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.discardZone.getCards().some((c) => c.isSong()),
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

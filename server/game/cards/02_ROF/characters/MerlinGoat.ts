import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HERE I COME! When you play this character and when he leaves play, gain 1 lore.
// flavor_text: He always was a stubborn old goat.%—Madam Mim

export default class MerlinGoat extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '51_ROF',
            internalName: 'merlin_goat',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[HERE I COME!]',
            text: 'When you play this character and when he leaves play, gain 1 lore.'
        });

        registrar.addWhenPlayedAbility({
            title: '[HERE I COME!] When you play this character, gain 1 lore.',
            hideFromPanel: true,
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
        });

        registrar.addTriggeredAbility({
            title: '[HERE I COME!] When this character leaves play, gain 1 lore.',
            hideFromPanel: true,
            when: {
                onCardLeavesPlay: (event, context) => event.card === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
        });
    }
}

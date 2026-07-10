import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Adventurous Heart\ Whenever you play a location, gain 1 lore.
// flavor_text: "Every moment we're together is an adventure."

export default class EllieFredricksenLovingWife extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '75_ATV',
            internalName: 'ellie fredricksen_loving wife',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Adventurous Heart] Whenever you play a location, gain 1 lore.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isLocation() &&
                    event.player === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
        });
    }
}

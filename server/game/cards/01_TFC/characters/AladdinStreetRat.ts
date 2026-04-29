import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: IMPROVISE When you play this character, each opponent loses 1 lore.
// flavor_text: It can be hard to tell the difference between a diamond in the rough and someone who's just, well, rough.

export default class AladdinStreetRat extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '105_TFC',
            internalName: 'aladdin_street rat',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[IMPROVISE] When you play this character, each opponent loses 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: -1,
                type: GainLoreType.Other,
                target: context.player.opponent,
            })),
        });
    }
}

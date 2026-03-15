import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CRIME OF OPPORTUNITY When you play this character, chosen opponent loses 1 lore.
// flavor_text: Silence is golden. And he loves gold.

export default class StabbingtonBrotherWithAPatch extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '128_ARI',
            internalName: 'stabbington brother_with a patch',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CRIME OF OPPORTUNITY] When you play this character, chosen opponent loses 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                type: GainLoreType.Other,
                loreAmount: -1,
                target: context.player.opponent
            }))
        });
    }
}

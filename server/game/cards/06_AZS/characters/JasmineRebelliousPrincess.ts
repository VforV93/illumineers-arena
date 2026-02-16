import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YOU'LL NEVER MISS IT Whenever this character quests, each opponent loses 1 lore.
// flavor_text: Even the smallest mouse can make the biggest difference.

export default class JasmineRebelliousPrincess extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '106_AZS',
            internalName: 'jasmine_rebellious princess',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[YOU\'LL NEVER MISS IT] Whenever this character quests, each opponent loses 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                type: GainLoreType.Other,
                loreAmount: -1,
                target: context.player.opponent
            }))
        });
    }
}

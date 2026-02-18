import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LOOT DROP When this character is banished, gain 1 lore.
export default class CalhounHardNosedLeader extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '32_JAF',
            internalName: 'calhoun_hard-nosed leader',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[LOOT DROP] When this character is banished, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 1,
                type: GainLoreType.Other,
            }),
        });
    }
}


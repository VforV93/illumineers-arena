import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TANGLE When you play this character, each opponent loses 1 lore.
export default class RapunzelLettingDownHerHair extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '121_TFC',
            internalName: 'rapunzel_letting down her hair',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[TANGLE] When you play this character, each opponent loses 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                type: GainLoreType.Other,
                loreAmount: -1,
                target: context.player.opponent,
            })),
        });
    }
}

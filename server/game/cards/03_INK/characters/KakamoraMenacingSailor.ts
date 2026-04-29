import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: PLUNDER When you play this character, each opponent loses 1 lore.
// flavor_text: There's a bunch more where he came from.

export default class KakamoraMenacingSailor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '111_INK',
            internalName: 'kakamora_menacing sailor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[PLUNDER] When you play this character, each opponent loses 1 <LORE>.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                target: context.player.opponent,
                loreAmount: -1,
                type: GainLoreType.Other,
            })),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Get This Right\ When you play this character, each opponent loses 1 lore.
// flavor_text: "Is there anything on this menu that isn't swimming in gravy?"

export default class YzmaChoosyCustomer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '110_ATV',
            internalName: 'yzma_choosy customer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Get This Right] When you play this character, each opponent loses 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: -1,
                type: GainLoreType.Other,
                target: context.player.opponent,
            })),
        });
    }
}

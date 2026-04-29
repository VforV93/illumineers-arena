import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: IT'S TOO EASY! When you play this character, each opponent loses 1 lore. You may draw a card for each 1 lore lost this way.
// flavor_text: The first Rule of Villainy: If you're going to be evil, you've got to have STYLE.
// Note: In 2-player games each opponent loses 1 lore total, so you may draw 1 card.

export default class UrsulaPowerHungry extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '59_TFC',
            internalName: 'ursula_power hungry',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[IT\'S TOO EASY!] When you play this character, each opponent loses 1 lore. You may draw a card for each 1 lore lost this way.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: -1,
                type: GainLoreType.Other,
                target: context.player.opponent,
            })),
            ifYouDo: () => ({
                title: 'Draw a card for each 1 lore lost.',
                optional: true,
                immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({
                    target: context.player,
                    amount: 1,
                })),
            }),
        });
    }
}

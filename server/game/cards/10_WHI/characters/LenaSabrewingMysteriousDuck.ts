import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LenaSabrewingMysteriousDuck extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '42_WHI',
            internalName: 'lena sabrewing_mysterious duck',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ARCANE CONNECTION] When you play this character, if you have a character or location in play with a card under them, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) =>
                    context.source.owner.getPlayCards().some((card) =>
                        (card.isCharacter() || card.isLocation()) && card.hasCardUnder()
                    ),
                onTrue: AbilityHelper.immediateEffects.gainLore({
                    type: GainLoreType.Other,
                    loreAmount: 1,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}

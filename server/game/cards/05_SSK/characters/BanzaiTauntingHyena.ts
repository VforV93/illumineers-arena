// rules_text: HERE KITTY, KITTY, KITTY When you play this character, you may exert chosen damaged character.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BanzaiTauntingHyena extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '87_SSK',
            internalName: 'banzai_taunting hyena',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HERE KITTY, KITTY, KITTY] When you play this character, you may exert chosen damaged character.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });
    }
}

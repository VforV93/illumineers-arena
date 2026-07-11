import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Watch This!\ When you play this character, you may banish chosen character with 5 {S} or more.

export default class GastonSuperiorArcher extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '15_ATV',
            internalName: 'gaston_superior archer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Watch This!] When you play this character, you may banish chosen character with 5 <STRENGTH> or more.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.isCharacter() && card.getStrength() >= 5,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}

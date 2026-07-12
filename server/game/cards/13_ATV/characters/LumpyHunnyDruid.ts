import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Welcome Healing\ When you play this character, you may move up to 2 damage from chosen character to chosen opposing character.
// flavor_text: “Time for the heffalump healing touch!”

export default class LumpyHunnyDruid extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '42_ATV',
            internalName: 'lumpy_hunny druid',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Welcome Healing] When you play this character, you may move up to 2 damage from chosen character to chosen opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.moveDamage({
                amountToDistribute: 2,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
            }),
        });
    }
}

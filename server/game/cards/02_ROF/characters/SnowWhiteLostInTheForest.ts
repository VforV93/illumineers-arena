import AbilityHelper from '../../../AbilityHelper';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

// rules_text: I WON'T HURT YOU When you play this character, you may remove up to 2 damage from chosen character.
// flavor_text: Why, you're all alone, just like me.

export default class SnowWhiteLostInTheForest extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '23_ROF',
            internalName: 'snow white_lost in the forest',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I WON\'T HURT YOU] When you play this character, you may remove up to 2 damage from chosen character.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 2,
                maxPerTarget: 2,
                maxTargets: 1,
                canChooseNoTargets: true,
                canDistributeLess: true,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                zoneFilter: WildcardZoneName.AnyPlay,
                isRemoving: true,
            }),
        });
    }
}

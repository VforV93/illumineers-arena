// rules_text: YOUR BROTHERS NEED GUIDANCE When you play this character, you may remove up to 1 damage from chosen character or location.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TananaWiseWoman extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '156_SSK',
            internalName: 'tanana_wise woman',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[YOUR BROTHERS NEED GUIDANCE] When you play this character, you may remove up to 1 damage from chosen character or location.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Character, CardType.Location],
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                cardCondition: (card) => (card.isCharacter() || card.isLocation()) && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                    amountToDistribute: 1,
                    maxPerTarget: 1,
                    canDistributeLess: true,
                    canChooseNoTargets: true,
                    isRemoving: true,
                    controller: WildcardRelativePlayer.Any,
                    cardTypeFilter: [CardType.Character, CardType.Location],
                    zoneFilter: WildcardZoneName.AnyPlay,
                    maxTargets: 1,
                })
            }
        });
    }
}

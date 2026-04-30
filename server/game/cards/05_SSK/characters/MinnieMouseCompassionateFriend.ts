// rules_text: PATCH THEM UP Whenever this character quests, you may remove up to 2 damage from chosen character.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MinnieMouseCompassionateFriend extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '24_SSK',
            internalName: 'minnie mouse_compassionate friend',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[PATCH THEM UP] Whenever this character quests, you may remove up to 2 damage from chosen character.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                    amountToDistribute: 2,
                    maxPerTarget: 2,
                    canDistributeLess: true,
                    canChooseNoTargets: true,
                    isRemoving: true,
                    controller: WildcardRelativePlayer.Any,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    maxTargets: 1,
                }),
            },
        });
    }
}

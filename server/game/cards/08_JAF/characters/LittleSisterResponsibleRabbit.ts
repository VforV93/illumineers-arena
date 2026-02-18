import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LET ME HELP When you play this character, you may remove up to 1 damage from chosen character.
export default class LittleSisterResponsibleRabbit extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '163_JAF',
            internalName: 'little sister_responsible rabbit',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[LET ME HELP] When you play this character, you may remove up to 1 damage from chosen character.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter(),
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    amountToDistribute: 1,
                    maxPerTarget: 1,
                    maxTargets: 1,
                    canChooseNoTargets: true,
                    canDistributeLess: true,
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    isRemoving: true,
                }),
            })
        });
    }
}

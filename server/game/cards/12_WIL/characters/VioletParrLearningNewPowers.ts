import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class VioletParrLearningNewPowers extends CharacterCard {
    protected override getImplementationId () {
        return { id: '63_WIL', internalName: 'violet parr_learning new powers' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Deflect] When you play this character, you may move 1 damage from chosen character to chosen opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 1, maxTargets: 1, canDistributeLess: true, canChooseNoTargets: true,
                controller: WildcardRelativePlayer.Any, cardTypeFilter: CardType.Character, isRemoving: true,
            }),
            ifYouDo: {
                title: 'Deal 1 damage to chosen opposing character.',
                immediateEffect: AbilityHelper.immediateEffects.selectCard({
                    controller: RelativePlayer.Opponent, cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character, immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
                }),
            },
        });
    }
}

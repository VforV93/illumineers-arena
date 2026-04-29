import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Restoring Recipe\ When you play this character and whenever she quests, you may remove up to 1 damage from chosen character or location.

export default class JulietaMadrigalCaringBaker extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '24_WIL',
            internalName: 'julieta madrigal_caring baker',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Restoring Recipe] When you play this character, you may remove up to 1 damage from chosen character or location.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 1,
                maxPerTarget: 1,
                maxTargets: 1,
                isRemoving: true,
                canChooseNoTargets: true,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: [CardType.Character, CardType.Location],
            }),
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[Restoring Recipe] Whenever this character quests, you may remove up to 1 damage from chosen character or location.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 1,
                maxPerTarget: 1,
                maxTargets: 1,
                isRemoving: true,
                canChooseNoTargets: true,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: [CardType.Character, CardType.Location],
            }),
        });
    }
}

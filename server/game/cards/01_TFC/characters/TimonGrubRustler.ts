import AbilityHelper from '../../../AbilityHelper';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

// rules_text: TASTES LIKE CHICKEN When you play this character, you may remove up to 1 damage from chosen character.
// flavor_text: There's all manner of tasty treats in the world—ya just gotta know where to look.

export default class TimonGrubRustler extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '24_TFC',
            internalName: 'timon_grub rustler',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[TASTES LIKE CHICKEN] When you play this character, you may remove up to 1 damage from chosen character.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 1,
                maxPerTarget: 1,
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

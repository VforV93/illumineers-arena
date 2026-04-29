import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \This Will Help\ When you play this character, remove up to 2 damage from chosen character.

export default class MirabelMadrigalResourcefulDaughter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '142_WIL',
            internalName: 'mirabel madrigal_resourceful daughter',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[This Will Help] When you play this character, remove up to 2 damage from chosen character.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 2,
                maxPerTarget: 2,
                maxTargets: 1,
                isRemoving: true,
                canChooseNoTargets: true,
                canDistributeLess: true,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
            }),
        });
    }
}

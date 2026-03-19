import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RabbitIndignantPirate extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '22_AZS',
            internalName: 'rabbit_indignant pirate',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[BE MORE CAREFUL] When you play this character, you may remove up to 1 damage from chosen character.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 1,
                maxTargets: 1,
                canChooseNoTargets: true,
                isRemoving: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
            }),
        });
    }
}

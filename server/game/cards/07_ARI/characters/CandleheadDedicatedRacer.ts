import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class CandleheadDedicatedRacer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '17_ARI',
            internalName: 'candlehead_dedicated racer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[WINNING ISN\'T EVERYTHING] When this character is banished, you may remove up to 2 damage from chosen character.',
            optional: true,
            when: {
                onCardBanished: (event, context) => event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                cardCondition: (card) => card.isCharacter() && (card.damage ?? 0) > 0,
                amountToDistribute: 2,
                maxPerTarget: 2,
                maxTargets: 1,
                canChooseNoTargets: true,
                canDistributeLess: true,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                isRemoving: true
            })
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';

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
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter(),
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    amountToDistribute: 2,
                    canChooseNoTargets: true,
                    canDistributeLess: true,
                    cardTypeFilter: CardType.Character,
                    maxTargets: 1,
                    isRemoving: true,
                }),
            })
        });
    }
}

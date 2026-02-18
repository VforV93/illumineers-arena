import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class RestoringTheHeart extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '39_ARI',
            internalName: 'restoring the heart',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Remove up to 3 damage from chosen character or location. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw(),
                AbilityHelper.immediateEffects.selectCard({
                    canChooseNoCards: true,
                    cardTypeFilter: [CardType.Character, CardType.Location],
                    zoneFilter: WildcardZoneName.AnyPlay,
                    cardCondition: (card) => card.isCharacter() || card.isLocation(),
                    immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                        cardCondition: (card) => (card.isCharacter() || card.isLocation()) && card.damage > 0,
                        amountToDistribute: 3,
                        maxPerTarget: 3,
                        canChooseNoTargets: true,
                        canDistributeLess: true,
                        cardTypeFilter: [CardType.Character, CardType.Location],
                        zoneFilter: WildcardZoneName.AnyPlay,
                        isRemoving: true,
                    }),
                })
            ])
        });
    }
}

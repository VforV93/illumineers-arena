import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: ARM YOURSELF 1 , Banish this item — Chosen character gains Challenger +3 this turn. (They get +3 while challenging.)
// flavor_text: One shot can change everything.

export default class LastCannon extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '202_ROF',
            internalName: 'last cannon',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[ARM YOURSELF] 1 <INK_COST>, Banish this item — Chosen character gains Challenger +3 this turn.',
            cost: [
                AbilityHelper.costs.abilityActivationResourceCost(1),
                AbilityHelper.costs.defeatSelf(),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 3 }),
                })),
            },
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class NaveensUkulele extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '31_AZS',
            internalName: 'naveen\'s ukulele',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[MAKE IT SING] <EXERT>, 1 <INK_COST>, Banish this item — Chosen character counts as having +3 cost to sing songs this turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
                AbilityHelper.costs.defeatSelf(),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 0,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 3,
                    }),
                }),
            },
        });
    }
}

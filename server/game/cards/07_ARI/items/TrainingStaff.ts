import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: PRECISION STRIKE <EXERT>, 1 <INK_COST> — Chosen character gains Challenger +2 this turn. (They get +2 while challenging.)
// flavor_text: Do not sit idle while others quest for glory. —Li Shang

export default class TrainingStaff extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '204_ARI',
            internalName: 'training staff',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[PRECISION STRIKE] <EXERT>, 1 <INK_COST> — Chosen character gains Challenger +2 this turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1) as any
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({
                        keyword: KeywordName.Challenger,
                        amount: 2
                    })
                }))
            }
        });
    }
}

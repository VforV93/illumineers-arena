import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: YOU KNOW WHAT HAPPENS <EXERT>, 2 <INK_COST> — Draw cards equal to the damage on chosen character of yours, then banish them.
export default class DinnerBell extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '134_ROF',
            internalName: 'dinner bell',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[YOU KNOW WHAT HAPPENS] <EXERT>, 2 <INK_COST> — Draw cards equal to the damage on chosen character of yours, then banish them.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                    const chosenCharacter = context.target;
                    const drawAmount = chosenCharacter?.damage ?? 0;
                    return [
                        AbilityHelper.immediateEffects.draw((ctx) => ({
                            target: ctx.player,
                            amount: drawAmount,
                        })),
                        AbilityHelper.immediateEffects.defeat({ target: chosenCharacter }),
                    ];
                }),
            },
        });
    }
}

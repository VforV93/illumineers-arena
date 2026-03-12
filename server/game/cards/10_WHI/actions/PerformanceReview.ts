import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class PerformanceReview extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '64_WHI',
            internalName: 'performance review',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: '<EXERT> chosen ready character of yours to draw cards equal to that character\'s <LORE>.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && !card.exerted,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                    const chosenCharacter = context.target as any;
                    const loreAmount = chosenCharacter?.getQuestValue() ?? 0;
                    return [
                        AbilityHelper.immediateEffects.exert({ target: chosenCharacter }),
                        AbilityHelper.immediateEffects.draw((ctx) => ({
                            target: ctx.player,
                            amount: loreAmount
                        }))
                    ];
                })
            }
        });
    }
}

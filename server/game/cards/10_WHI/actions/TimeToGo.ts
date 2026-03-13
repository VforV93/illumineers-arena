import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TimeToGo extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '131_WHI',
            internalName: 'time to go!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish chosen character of yours to draw 2 cards. If that character had a card under them, draw 3 cards instead.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                    const chosenCharacter = context.target as any;
                    const hadCardUnder = chosenCharacter?.numberOfCardsUnder() > 0;
                    return [
                        AbilityHelper.immediateEffects.defeat({ target: chosenCharacter }),
                        AbilityHelper.immediateEffects.draw((ctx) => ({
                            target: ctx.player,
                            amount: hadCardUnder ? 3 : 2
                        }))
                    ];
                })
            }
        });
    }
}

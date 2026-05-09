import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class NanisPayback extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '127_WSP',
            internalName: 'nani\'s payback'
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each opponent loses lore equal to the damage on chosen character of yours, to a maximum of 4 lore each. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Choose a character of yours, each opponent loses lore equal to their damage(max 4)']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Choose a character of yours.',
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Self,
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                            AbilityHelper.immediateEffects.gainLore({
                                type: GainLoreType.Other,
                                loreAmount: -Math.min(context.target?.damage ?? 0, 4),
                                target: context.player.opponent
                            }),
                            AbilityHelper.immediateEffects.draw({ target: context.player })
                        ])
                    }),
                })
            })
        });
    }
}
import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class Improvise extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '99_ROF',
            internalName: 'improvise',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gets +1 <STRENGTH> this turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Give +1 <STRENGTH>']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Chosen character gets +1 <STRENGTH> this turn.',
                        cardTypeFilter: CardType.Character,
                        immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                            target: context.target,
                            effect: AbilityHelper.ongoingEffects.modifyStats({
                                strength: 1,
                                willpower: 0,
                                lore: 0,
                                moveCost: 0,
                                singerValue: 0
                            })
                        }))
                    }),
                })
            })
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class HypnoticStrength extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '59_SSK',
            internalName: 'hypnotic strength',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Draw a card. Chosen character gains Challenger +2 this turn.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Give Challenger +2']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Chosen character gains Challenger +2 this turn.',
                        cardTypeFilter: CardType.Character,
                        immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                            effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 })
                        })
                    }),
                })
            })
        });
    }
}
import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheHorsemanStrikes extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '29_WHI',
            internalName: 'the horseman strikes!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Draw a card. You may banish chosen character with Evasive.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Banish chosen Evasive']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Banish chosen Evasive.',
                        cardTypeFilter: CardType.Character,
                        optional: true,
                        cardCondition: (card) => card.isCharacter() && card.hasSomeKeyword(KeywordName.Evasive),
                        immediateEffect: AbilityHelper.immediateEffects.defeat()
                    }),
                })
            })
        });
    }
}
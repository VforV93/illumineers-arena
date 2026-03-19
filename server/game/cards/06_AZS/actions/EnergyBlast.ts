import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class EnergyBlast extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '131_AZS',
            internalName: 'energy blast',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish chosen character. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Banish chosen character']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Banish chosen character.',
                        cardTypeFilter: CardType.Character,
                        immediateEffect: AbilityHelper.immediateEffects.defeat()
                    }),
                })
            })
        });
    }
}

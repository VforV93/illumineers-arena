import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { TargetMode } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class DevelopYourBrain extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '161_TFC',
            internalName: 'develop your brain',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Look at the top 2 cards of your deck. Put one into your hand and the other on the bottom of the deck.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch(
                {
                    targetMode: TargetMode.UpTo,
                    canChooseFewer: false,
                    revealSelected: false,
                    selectCount: 1,
                    searchCount: 2,
                    selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard()
                }
            )
        });
    }
}

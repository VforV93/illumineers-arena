import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { TargetMode } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class VisionOfTheFuture extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '160_SSK',
            internalName: 'vision of the future',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Look at the top 5 cards of your deck. Put one into your hand and the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch(
                {
                    targetMode: TargetMode.UpTo,
                    canChooseFewer: false,
                    revealSelected: false,
                    selectCount: 1,
                    searchCount: 5,
                    selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                    orderRemainingCards: true,
                }
            )
        });
    }
}
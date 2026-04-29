import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { RelativePlayer } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Each opponent reveals their hand. Draw a card.
// flavor_text: Helps you avoid unpleasant surprises.

export default class NothingToHide extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '165_ROF',
            internalName: 'nothing to hide',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each opponent reveals their hand. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.reveal((context) => ({
                    target: context.player.opponent.hand,
                    useDisplayPrompt: true,
                    promptedPlayer: RelativePlayer.Self,
                    activePromptTitle: 'Opponent\'s hand',
                })),
                AbilityHelper.immediateEffects.draw(),
            ]),
        });
    }
}

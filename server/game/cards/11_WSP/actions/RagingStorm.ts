import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class RagingStorm extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '28_WSP',
            internalName: 'raging storm',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish all characters.',
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.defeat((context) => ({
                    target: context.player.getPlayCharacters(),
                })),
                AbilityHelper.immediateEffects.defeat((context) => ({
                    target: context.player.opponent.getPlayCharacters(),
                })),
            ]),
        });
    }
}

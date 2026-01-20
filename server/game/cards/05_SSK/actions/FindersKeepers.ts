import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';

export default class FindersKeepers extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '60_SSK',
            internalName: 'finders keepers',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Draw 3 cards.',
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 3 })
        });
    }
}
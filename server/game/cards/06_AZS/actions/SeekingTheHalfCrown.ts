import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { Subtype } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class SeekingTheHalfCrown extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '64_AZS',
            internalName: 'seeking the half crown',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.addDecreaseCostAbility({
            title: 'For each Sorcerer character you have in play, you pay 1 less to play this action.',
            condition: (context) => context.player.hasSomePlayCharacter({
                condition: (card) => card.hasSomeSubtype(Subtype.Sorcerer),
            }),
            amount: (card, player) => player.getPlayCharacters({
                condition: (c) => c.hasSomeSubtype(Subtype.Sorcerer),
            }).length,
        });

        registrar.setActionAbility({
            title: 'Draw 2 cards.',
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 }),
        });
    }
}

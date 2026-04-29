import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityRestriction, DamageCounterType } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Ready all your characters and deal 1 damage to each of them. They can't quest for the rest of this turn.
// flavor_text: Catch them! Before they get away!

export default class OnYourFeetNow extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '130_INK',
            internalName: 'on your feet! now!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Ready all your characters and deal 1 damage to each of them. They can\'t quest for the rest of this turn.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const characters = context.player.getPlayCharacters();
                return [
                    AbilityHelper.immediateEffects.ready(() => ({ target: characters })),
                    AbilityHelper.immediateEffects.damageCounter(() => ({
                        type: DamageCounterType.Add,
                        amount: 1,
                        target: characters,
                    })),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect(() => ({
                        target: characters,
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                    })),
                ];
            }),
        });
    }
}

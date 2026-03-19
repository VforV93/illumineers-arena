import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class LeadTheWay extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '129_AZS',
            internalName: 'lead the way',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Your characters get +2 <STRENGTH> this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters(),
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 2,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}

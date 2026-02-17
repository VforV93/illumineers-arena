import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen character gets +1 <LORE> this turn.
// flavor_text: Be proud of that badge. You earned it. —Judy Hopps

export default class GoodJob extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '27_AZS',
            internalName: 'good job!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gets +1 <LORE> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 0,
                        willpower: 0,
                        lore: 1,
                        moveCost: 0,
                        singerValue: 0
                    })
                })
            }
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, Subtype, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class PrepareToBoard extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '94_AZS',
            internalName: 'prepare to board!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gets +2 <STRENGTH> this turn. If a Pirate character is chosen, they get +3 <STRENGTH> instead.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => {
                    const isPirate = context.target.hasSomeSubtype(Subtype.Pirate);
                    return {
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: isPirate ? 3 : 2,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0,
                        }),
                    };
                }),
            },
        });
    }
}

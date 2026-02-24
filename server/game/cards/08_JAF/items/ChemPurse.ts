import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: HERE'S THE BEST PART Whenever you play a character, if you used Shift to play them, they get +4 this turn.
export default class ChemPurse extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '119_JAF',
            internalName: 'chem purse',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[HERE\'S THE BEST PART] Whenever you play a character, if you used Shift to play them, they get +4 <STRENGTH> this turn.',
            when: {
                onShiftDeclared: (event, context) => event.context.player === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: [context.event.shiftingCharacter],
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 4,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}

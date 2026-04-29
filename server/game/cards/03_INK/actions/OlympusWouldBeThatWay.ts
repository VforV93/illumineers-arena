import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityType } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Your characters get +3 strength while challenging a location this turn.
// flavor_text: Now that I set you free, what is the first thing you are going to do? —Hades

export default class OlympusWouldBeThatWay extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '197_INK',
            internalName: 'olympus would be that way',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Your characters get +3 <STRENGTH> while challenging a location this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters(),
                effect: AbilityHelper.ongoingEffects.gainAbility({
                    title: 'This character gets +3 <STRENGTH> while challenging a location this turn.',
                    type: AbilityType.Triggered,
                    when: {
                        onAttackDeclared: (event, abilityContext) =>
                            event.attack.attacker === abilityContext.source &&
                            event.attack.getAllTargets().some((t) => t.isLocation()),
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisAttackCardEffect((ctx) => ({
                        target: ctx.source,
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: 3,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0,
                        }),
                    })),
                }),
            })),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { GainLoreType } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: ROUTINE RUCKUS Whenever a character with 3 or more challenges another character while here, gain 1 lore. If the challenging character has 6 or more, gain 3 lore instead.

export default class SnugglyDucklingDisreputablePub extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '135_URS',
            internalName: 'snuggly duckling_disreputable pub',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[ROUTINE RUCKUS] Whenever a character with 3 or more challenges another character while here, gain 1 lore. If the challenging character has 6 or more, gain 3 lore instead.',
            when: {
                onAttackDeclared: (event, context) => {
                    const attacker = event.attack.attacker;
                    const targets = event.attack.getAllTargets();
                    return (
                        attacker.isInLocation(context.source) &&
                        targets.some((t) => t.isCharacter()) &&
                        attacker.getStrength() >= 3
                    );
                },
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => {
                const attacker = context.event?.attack?.attacker;
                const loreAmount = attacker && attacker.getStrength() >= 6 ? 3 : 1;
                return {
                    condition: () => true,
                    onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount, type: GainLoreType.Other }),
                    onFalse: AbilityHelper.immediateEffects.noAction(),
                };
            }),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { GainLoreType } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class BeastsCastleWinterGardens extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '136_WSP',
            internalName: 'beast\'s castle_winter gardens',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[SNOWBALL STANDOFF] Whenever a character here challenges another character, gain 1 lore.',
            when: {
                onAttackDeclared: (event, context) => {
                    const attacker = event.attack.attacker;
                    const attackTargets = event.attack.getAllTargets();
                    const attackerInLocation = attacker.isInLocation(context.source);
                    const challengesCharacter = attackTargets.some((target) => target.isCharacter());

                    return attackerInLocation && challengesCharacter;
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                type: GainLoreType.Other,
                loreAmount: 1
            })
        });
    }
}

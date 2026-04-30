import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { GainLoreType } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: IF YOU CAN MAKE IT HERE . . . During your turn, whenever a character banishes another character in a challenge while here, gain 2 lore.

export default class ThebesTheBigOlive extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '204_URS',
            internalName: 'thebes_the big olive',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[IF YOU CAN MAKE IT HERE . . .] During your turn, whenever a character banishes another character in a challenge while here, gain 2 lore.',
            when: {
                onCardBanished: (event, context) => {
                    const attacker = DefeatCardSystem.defeatSourceCard(event);
                    return context.source.owner === context.game.actionPhaseActivePlayer &&
                      event.isDefeatedByAttacker &&
                      event.defeatSource?.type === DefeatSourceType.Attack &&
                      event.defeatSource.attack.targets[0]?.isCharacter() &&
                      attacker != null &&
                      attacker.isCharacter() &&
                      attacker.isInLocation(context.source);
                },
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 2,
                type: GainLoreType.Other,
            }),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: CITY WALLS Whenever a character is challenged and banished while here, banish the challenging character.
// flavor_text: Sure it's a little small, but also it DOESN'T HAVE A POOL! —Kuzco

export default class KuzcoSPalaceHomeOfTheEmperor extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '102_INK',
            internalName: 'kuzco\'s palace_home of the emperor',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[CITY WALLS] Whenever a character is challenged and banished while here, banish the challenging character.',
            when: {
                onCardBanished: (event, context) =>
                    event.card.isCharacter() &&
                    event.lastKnownInformation?.parentLocation === context.source &&
                    event.defeatSource?.type === DefeatSourceType.Attack,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => {
                const banishedEvent = context.event;
                const attacker = DefeatCardSystem.defeatSourceCard(banishedEvent);
                return {
                    condition: () => attacker != null && attacker.isCharacter(),
                    onTrue: AbilityHelper.immediateEffects.defeat((ctx) => ({
                        target: DefeatCardSystem.defeatSourceCard(ctx.event) ?? []
                    })),
                    onFalse: AbilityHelper.immediateEffects.noAction(),
                };
            }),
        });
    }
}

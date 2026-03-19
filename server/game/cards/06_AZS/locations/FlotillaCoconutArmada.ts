import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { GainLoreType } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class FlotillaCoconutArmada extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '135_AZS',
            internalName: 'flotilla_coconut armada',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[TINY THIEVES] At the start of your turn, if you have a character here, all opponents lose 1 lore and you gain lore equal to the lore lost this way.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.source.charactersIn.length > 0,
                onTrue: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.gainLore((ctx) => ({
                        loreAmount: -1,
                        type: GainLoreType.Other,
                        target: ctx.player.opponent,
                    })),
                    AbilityHelper.immediateEffects.gainLore({
                        loreAmount: 1,
                        type: GainLoreType.Other,
                    }),
                ]),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

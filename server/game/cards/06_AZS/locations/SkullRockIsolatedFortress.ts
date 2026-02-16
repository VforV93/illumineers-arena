import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { GainLoreType, Subtype } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: FAMILIAR GROUND Characters get +1 <STRENGTH> while here. SAFE HAVEN At the start of your turn, if you have a Pirate character here, gain 1 lore.

export default class SkullRockIsolatedFortress extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '136_AZS',
            internalName: 'skull rock_isolated fortress',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[FAMILIAR GROUND] Characters get +1 <STRENGTH> while here.',
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });

        registrar.addTriggeredAbility({
            title: '[SAFE HAVEN] At the start of your turn, if you have a Pirate character here, gain 1 lore.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.source.charactersIn.some(
                        (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate)
                    ),
                onTrue: AbilityHelper.immediateEffects.gainLore({
                    type: GainLoreType.Other,
                    loreAmount: 1
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}

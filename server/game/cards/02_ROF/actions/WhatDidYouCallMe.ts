import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: Chosen damaged character gets +3 this turn.
// flavor_text: No one can have a higher opinion of you than I have, and I think you're a slimy, contemptible sewer rat! —Basil

export default class WhatDidYouCallMe extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '132_ROF',
            internalName: 'what did you call me?',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen damaged character gets +3 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 3, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}

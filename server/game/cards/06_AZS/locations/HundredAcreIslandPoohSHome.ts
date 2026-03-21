import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { GainLoreType } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: FRIENDS FOREVER During an opponent's turn, whenever a character is banished while here, gain 1 lore.

export default class HundredAcreIslandPoohSHome extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '34_AZS',
            internalName: 'hundred acre island_pooh\'s home',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[FRIENDS FOREVER] During an opponent\'s turn, whenever a character is banished while here, gain 1 lore.',
            when: {
                onCardBanished: (event, context) =>
                    event.card.isCharacter() &&
                    event.lastKnownInformation?.parentLocation === context.source &&
                    context.game.actionPhaseActivePlayer === context.source.owner.opponent
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 1,
                type: GainLoreType.Other
            })
        });
    }
}

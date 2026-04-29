import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: GONNA TAKE YOU THERE Whenever a character quests while here, you may draw a card, then choose and discard a card.
// flavor_text: A place to find what you need, not just what you want.

export default class TheBayouMysteriousSwamp extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '204_INK',
            internalName: 'the bayou_mysterious swamp',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[GONNA TAKE YOU THERE] Whenever a character quests while here, you may draw a card, then choose and discard a card.',
            optional: true,
            when: {
                onQuest: (event, context) =>
                    event.card?.isCharacter() &&
                    event.card.isInLocation(context.source) &&
                    context.source.controller === context.player,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw(),
            ifYouDo: () => ({
                title: 'Choose and discard a card.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 1,
                })),
            }),
        });
    }
}

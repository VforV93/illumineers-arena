import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, EventName, WildcardRelativePlayer } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: MAGICAL TOUCH During your turn, whenever a card is put into your inkwell, you may move 1 damage counter from chosen character to chosen opposing character.
// flavor_text: Shanzay's coil flared, sending a tendril of mystical energy toward the damaged glimmer.

export default class AmethystCoil extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '84_ARI',
            internalName: 'amethyst coil',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[MAGICAL TOUCH] During your turn, whenever a card is put into your inkwell, you may move 1 damage counter from chosen character to chosen opposing character.',
            optional: true,
            when: {
                [EventName.OnCardInked]: (event, context) =>
                    event.player === context.source.owner &&
                    context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.moveDamage({
                amountToDistribute: 1,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
            }),
        });
    }
}

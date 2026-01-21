import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class EmeraldChromicon extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '100_SSK',
            internalName: 'emerald chromicon',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[EMERALD LIGHT] During opponents\' turns, whenever one of your characters is banished, you may return chosen character to their player\'s hand.',
            when: {
                onCardBanished: (event, context) => context.game.actionPhaseActivePlayer === context.source.owner.opponent && event.card.isCharacter() && event.card.owner === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            })
        });
    }
}
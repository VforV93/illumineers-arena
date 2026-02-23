import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: CHAPTER THREE , Banish one of your other items — Put the top card of your deck into your inkwell facedown and exerted.
export default class BellesFavoriteBook extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '179_JAF',
            internalName: 'belle\'s favorite book',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[CHAPTER THREE] <EXERT>, Banish one of your other items — Put the top card of your deck into your inkwell facedown and exerted.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.defeat({ zoneFilter: ZoneName.Item, controller: RelativePlayer.Self, cardCondition: (card, context) => card.uuid !== context.source.uuid })],
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({
                target: context.player.getTopCardOfDeck(),
            }))
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { PlayItemAction } from '../../../actions/PlayItemAction';

export default class FamilyFishingPole extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '100_FAB',
            internalName: 'family fishing pole',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayItemAction(this.game, this, {
            ...properties,
            entersExerted: true
        });
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        this.addPrintedTextAbility({ name: '[WATCH CLOSELY]', text: 'This item enters play exerted.' });
        registrar.addActionAbility({
            title: '[THE PERFECT CAST] <EXERT>, 1 <INK_COST>, Banish this item — Return chosen exerted character of yours to your hand to gain 2 lore.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
                AbilityHelper.costs.defeatSelf()
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.exerted,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
                // AbilityHelper.immediateEffects.sequential([
                //     AbilityHelper.immediateEffects.returnToHand(),
                //     AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other })
                // ])
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Gain 2 lore.',
                thenCondition: () => ifYouDoContext.events[0].target.isCharacter() && ifYouDoContext.events[0].target.zone === ZoneName.Hand,
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other })
            })
        });
    }
}

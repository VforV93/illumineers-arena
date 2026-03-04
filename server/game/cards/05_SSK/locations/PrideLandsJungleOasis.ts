// rules_text: OUR HUMBLE HOME While you have 3 or more characters here, you may banish this location to play a character from your discard for free.

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class PrideLandsJungleOasis extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '34_SSK',
            internalName: 'pride lands_jungle oasis',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[OUR HUMBLE HOME] Banish this location to play a character from your discard for free.',
            condition: (context) =>
                context.source.owner.getPlayCharacters().filter(
                    (card) => card.isInLocation(context.source)
                ).length >= 3,
            cost: AbilityHelper.costs.defeatSelf(),
            targetResolver: {
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                    playAsType: CardType.Character,
                    adjustCost: { costAdjustType: CostAdjustType.Free }
                })
            }
        });
    }
}

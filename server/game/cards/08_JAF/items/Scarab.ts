import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, Subtype, TargetMode, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class Scarab extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '83_JAF',
            internalName: 'scarab',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SEARCH THE SANDS] <EXERT>, 2 <INK_COST> — Return an Illusion character card from your discard to your hand.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(2)],
            targetResolver: {
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Illusion),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}

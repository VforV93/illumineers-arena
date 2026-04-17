import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Shift a character from your discard for free.
// flavor_text: "The vine is full of flood ink. You won't believe what it can do with a little encouragement!" —Isabela Madrigal

export default class Metamorphosis extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '31_WIL',
            internalName: 'metamorphosis',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Shift a character from your discard for free.',
            targetResolver: {
                zoneFilter: ZoneName.Discard,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasSomeKeyword(KeywordName.Shift),
                immediateEffect: AbilityHelper.immediateEffects.playCardWithShiftFromOutOfPlay({
                    playAsType: CardType.Character,
                    adjustCost: { costAdjustType: CostAdjustType.Free },
                    canPlayFromAnyZone: true,
                }),
            },
        });
    }
}

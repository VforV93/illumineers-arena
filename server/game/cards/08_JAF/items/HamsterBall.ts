import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: ROLL WITH THE PUNCHES , 1 — Chosen character with no damage gains Resist +2 until the start of your next turn.
export default class HamsterBall extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '204_JAF',
            internalName: 'hamster ball',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[ROLL WITH THE PUNCHES] <EXERT>, 1 <INK_COST> — Chosen character with no damage gains Resist +2 until the start of your next turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && (card.damage ?? 0) === 0,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    targetPlayer: context.player,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
                })),
            },
        });
    }
}

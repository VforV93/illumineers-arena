import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: PROTECTION — Chosen character gains Resist +1 until the start of your next turn. (Damage dealt to them is reduced by 1.)
// flavor_text: Built by the tiniest of hands for the bravest of hearts.

export default class MouseArmor extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '203_ROF',
            internalName: 'mouse armor',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[PROTECTION] <EXERT> — Chosen character gains Resist +1 until the start of your next turn.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.player,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
                })),
            },
        });
    }
}

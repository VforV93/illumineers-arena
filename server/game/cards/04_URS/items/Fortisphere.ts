import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: RESOURCEFUL When you play this item, you may draw a card. EXTRACT OF STEEL 1 {I}, Banish this item — Chosen character of yours gains Bodyguard until the start of your next turn.

export default class Fortisphere extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '200_URS',
            internalName: 'fortisphere',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[RESOURCEFUL] When you play this item, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw(),
        });

        registrar.addActionAbility({
            title: '[EXTRACT OF STEEL] 1 <INK_COST>, Banish this item — Chosen character of yours gains Bodyguard until the start of your next turn.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(1), AbilityHelper.costs.defeatSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.player,
                    effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Bodyguard),
                })),
            },
        });
    }
}

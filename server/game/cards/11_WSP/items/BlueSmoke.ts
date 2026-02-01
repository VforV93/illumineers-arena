import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class BlueSmoke extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '166_WSP',
            internalName: 'blue smoke',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[THEATRICAL ENTRANCE] If you have a character named Darkwing Duck in play, you pay 1 less to play this item.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Darkwing Duck', CardType.Character),
            amount: 1,
        });

        registrar.addActionAbility({
            title: '[CLOUD OF MYSTERY] <EXERT>, 1 INK_COST>, Banish this item — Chosen character gains Ward until the start of your next turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
                AbilityHelper.costs.defeatSelf(),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward }),
                    targetPlayer: context.source.controller
                }))
            }
        });
    }
}


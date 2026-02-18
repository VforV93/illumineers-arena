import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: INSIDE JOB If you have a character named Donald Duck in play, you pay 1 less to play this item. PAYOFF — Chosen character gets -1 until the start of your next turn.
export default class TheNephewsPiggyBank extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '44_JAF',
            internalName: 'the nephews\' piggy bank',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[INSIDE JOB] If you have a character named Donald Duck in play, you pay 1 less to play this item.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Donald Duck', CardType.Character),
            amount: 1,
        });

        registrar.addActionAbility({
            title: '[PAYOFF] <EXERT> — Chosen character gets -1 <STRENGTH> until the start of your next turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    targetPlayer: context.player,
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: -1,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0
                    })
                }))
            }
        });
    }
}


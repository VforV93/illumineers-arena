import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: HOLD STILL When you play this item, exert chosen opposing character. IT'S STUCK , 1 — Exert chosen opposing item. It can't ready at the start of its next turn.
export default class IceSpikes extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '84_JAF',
            internalName: 'ice spikes',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HOLD STILL] When you play this item, exert chosen opposing character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });

        registrar.addActionAbility({
            title: '[IT\'S STUCK] <EXERT>, 1 <INK_COST> — Exert chosen opposing item. It can\'t ready at the start of its next turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.exert(),
                    AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.DoesNotReadyDuringRegroup,
                        }),
                    })),
                ]),
            },
        });
    }
}


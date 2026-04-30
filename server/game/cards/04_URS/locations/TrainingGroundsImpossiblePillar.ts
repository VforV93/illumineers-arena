import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: STRENGTH OF MIND 1 — Chosen character here gets +1 this turn.

export default class TrainingGroundsImpossiblePillar extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '136_URS',
            internalName: 'training grounds_impossible pillar',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[STRENGTH OF MIND] 1 <INK_COST> — Chosen character here gets +1 <STRENGTH> this turn.',
            cost: AbilityHelper.costs.abilityActivationResourceCost(1),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card.isCharacter() && card.isInLocation(context.source),
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 1,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    }),
                })),
            },
        });
    }
}

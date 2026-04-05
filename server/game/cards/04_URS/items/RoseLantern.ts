import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, DamageCounterType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import { CardTargetResolver } from '../../../core/ability/abilityTargets/CardTargetResolver';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: MYSTICAL PETALS <EXERT>, 2 <INK_COST> — Move 1 damage counter from chosen character to chosen opposing character.
export default class RoseLantern extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '65_URS',
            internalName: 'rose lantern',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[MYSTICAL PETALS] <EXERT>, 2 <INK_COST> — Move 1 damage counter from chosen character to chosen opposing character.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => {
                    const targetResolver = new CardTargetResolver('damageTarget', {
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character,
                    });
                    return targetResolver.hasLegalTarget(context);
                },
                onTrue: AbilityHelper.immediateEffects.distributeHealingAmong({
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    amountToDistribute: 1,
                    controller: WildcardRelativePlayer.Any,
                    cardTypeFilter: CardType.Character,
                    maxTargets: 1,
                    canChooseNoTargets: true,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            }),
            ifYouDo: (ifYouDoContext) => ({
                title: 'Move the damage counter to chosen opposing character.',
                ifYouDoCondition: () => (ifYouDoContext.events[0]?.totalDistributed ?? 0) > 0,
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.damageCounter({
                        type: DamageCounterType.Move,
                        amount: ifYouDoContext.events[0]?.totalDistributed ?? 0,
                    }),
                },
            }),
        });
    }
}

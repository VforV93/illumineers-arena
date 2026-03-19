import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, DamageCounterType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import { CardTargetResolver } from '../../../core/ability/abilityTargets/CardTargetResolver';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MakingMagic extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '62_AZS',
            internalName: 'making magic',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Move 1 damage counter from chosen character to chosen opposing character. Draw a card.',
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
                    cardCondition: (card) => card.isCharacter(),
                    amountToDistribute: 1,
                    canChooseNoTargets: true,
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    maxTargets: 1,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            }),
            ifYouDo: (ifYouDoContext) => ({
                title: 'Move the damage counter to chosen opposing character.',
                thenCondition: () => (ifYouDoContext.events[0]?.totalDistributed ?? 0) > 0,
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
            then: {
                title: 'Draw a card.',
                immediateEffect: AbilityHelper.immediateEffects.draw(),
            },
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, DamageCounterType, GainLoreType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import { CardTargetResolver } from '../../../core/ability/abilityTargets/CardTargetResolver';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MysticalTreeMamaOdiesHome extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '69_AZS',
            internalName: 'mystical tree_mama odie\'s home',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[NOT BAD] At the start of your turn, you may move 1 damage counter from chosen character here to chosen opposing character.',
            optional: true,
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => {
                    const targetResolver = new CardTargetResolver('damageTarget', {
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character,
                    });
                    return targetResolver.hasLegalTarget(context);
                },
                onTrue: AbilityHelper.immediateEffects.distributeHealingAmong((context) => ({
                    amountToDistribute: 1,
                    canChooseNoTargets: true,
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    maxTargets: 1,
                    cardCondition: (card) => card.isCharacter() && context.source.charactersIn.includes(card),
                })),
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
        });

        registrar.addTriggeredAbility({
            title: '[HARD-EARNED WISDOM] At the start of your turn, if you have a character named Mama Odie here, gain 1 lore.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.source.charactersIn.some((card) => card.title.toLowerCase() === 'mama odie'),
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

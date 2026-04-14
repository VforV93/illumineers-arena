import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, GainLoreType, WildcardRelativePlayer } from '../../../core/Constants';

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
            immediateEffect: AbilityHelper.immediateEffects.moveDamage((context) => ({
                amountToDistribute: 1,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
                cardCondition: (card) => card.isCharacter() && card.damage > 0 && context.source.charactersIn.includes(card),
            })),
        });

        registrar.addTriggeredAbility({
            title: '[HARD-EARNED WISDOM] At the start of your turn, if you have a character named Mama Odie here, gain 1 lore.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.source.charactersIn.some((card) => card.hasName('Mama Odie')),
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

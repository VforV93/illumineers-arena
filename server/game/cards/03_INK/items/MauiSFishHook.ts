import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: IT'S MAUI TIME! If you have a character named Maui in play, you may use this item's Shapeshift ability for free. SHAPESHIFT , 2 — Choose one: • Chosen character gains Evasive until the start of your next turn. • Chosen character gets +3 this turn.
// TODO: free if Maui in play (conditional free cost not yet supported in engine)

export default class MauiSFishHook extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '132_INK',
            internalName: 'maui\'s fish hook',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SHAPESHIFT] <EXERT>, 2 <INK_COST> — Choose one: Chosen character gains Evasive until the start of your next turn, or chosen character gets +3 this turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Chosen character gains Evasive until the start of your next turn']: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        controller: WildcardRelativePlayer.Any,
                        immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                            target: context.target,
                            targetPlayer: context.player,
                            effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
                        })),
                    }),
                    ['Chosen character gets +3 this turn']: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        controller: WildcardRelativePlayer.Any,
                        immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                            target: context.target,
                            effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 3, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                        })),
                    }),
                }),
            }),
        });
    }
}

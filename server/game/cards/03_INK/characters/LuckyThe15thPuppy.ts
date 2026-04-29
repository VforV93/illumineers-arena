import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: GOOD AS NEW <EXERT> — Reveal the top 3 cards of your deck. You may put each character card with cost 2 or less into your hand. Put the rest on the bottom of your deck in any order. PUPPY LOVE Whenever this character quests, if you have 4 or more other characters in play, your other characters get +1 this turn.

export default class LuckyThe15thPuppy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '8_INK',
            internalName: 'lucky_the 15th puppy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[GOOD AS NEW] <EXERT> — Reveal the top 3 cards of your deck. You may put each character card with cost 2 or less into your hand. Put the rest on the bottom of your deck in any order.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 3,
                searchCount: 3,
                cardCondition: (card) => card.isCharacter() && card.hasCost() && card.cost <= 2,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: true,
            }),
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[PUPPY LOVE] Whenever this character quests, if you have 4 or more other characters in play, your other characters get +1 this turn.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.player.getPlayCharacters({ condition: (c) => c !== context.source }).length >= 4,
                onTrue: AbilityHelper.immediateEffects.forThisTurnCardEffect((ctx) => ({
                    target: ctx.player.getPlayCharacters({ condition: (c) => c !== ctx.source }),
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DARK KNOWLEDGE Whenever this character quests, you may draw a card DIVINATION During your turn, whenever you draw a card, you may move 1 damage counter from chosen character to chosen opposing character.

export default class MaleficentMistressOfAllEvil extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '51_INK',
            internalName: 'maleficent_mistress of all evil',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[DARK KNOWLEDGE] Whenever this character quests, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });

        registrar.addTriggeredAbility({
            title: '[DIVINATION] During your turn, whenever you draw a card, you may move 1 damage counter from chosen character to chosen opposing character.',
            optional: true,
            when: {
                onCardsDrawn: (event, context) =>
                    event.player === context.source.controller &&
                    context.game.actionPhaseActivePlayer === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.moveDamage({
                amountToDistribute: 1,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
            }),
        });
    }
}

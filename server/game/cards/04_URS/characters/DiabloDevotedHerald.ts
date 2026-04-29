import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift: Discard an action card (You may discard an action card to play this on top of one of your characters named Diablo.) Evasive (Only characters with Evasive can challenge this character.) CIRCLE FAR AND WIDE During each opponent's turn, whenever they draw a card while this character is exerted, you may draw a card.

export default class DiabloDevotedHerald extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '70_URS',
            internalName: 'diablo_devoted herald',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[CIRCLE FAR AND WIDE] During each opponent\'s turn, whenever they draw a card while this character is exerted, you may draw a card.',
            optional: true,
            when: {
                onCardsDrawn: (event, context) =>
                    event.player === context.source.controller.opponent &&
                    context.game.actionPhaseActivePlayer === context.source.controller.opponent &&
                    context.source.exerted,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}

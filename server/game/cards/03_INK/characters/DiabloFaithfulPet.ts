import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LOOKING FOR AURORA Whenever you play a character named Maleficent, you may look at the top card of your deck. Put it on either the top or the bottom of your deck.
// flavor_text: With a little ink-enhanced magic, nothing escapes his sight.

export default class DiabloFaithfulPet extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '37_INK',
            internalName: 'diablo_faithful pet',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LOOKING FOR AURORA] Whenever you play a character named Maleficent, you may look at the top card of your deck. Put it on either the top or the bottom of your deck.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.isCharacter() &&
                    event.card.hasName('Maleficent'),
            },
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: false,
                revealSelected: false,
                selectCount: 1,
                searchCount: 1,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
            }),
        });
    }
}

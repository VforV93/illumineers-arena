import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LEARNING EXPERIENCE During an opponent's turn, whenever one of your other characters is banished, gain 1 lore.
export default class VinnieGreenPigeon extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '194_JAF',
            internalName: 'vinnie_green pigeon',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LEARNING EXPERIENCE] During an opponent\'s turn, whenever one of your other characters is banished, gain 1 lore.',
            when: {
                onCardBanished: (event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner.opponent &&
                    event.card.isCharacter() &&
                    event.card.owner === context.source.owner &&
                    event.card !== context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
        });
    }
}

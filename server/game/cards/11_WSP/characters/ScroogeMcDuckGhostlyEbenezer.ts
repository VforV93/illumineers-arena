import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ScroogeMcDuckGhostlyEbenezer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '104_WSP',
            internalName: 'scrooge mcduck_ghostly ebenezer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[COUNTING COINS] This character gets +1 <STRENGTH> and +1 <WILLPOWER> for each card under him.',
            matchTarget: (card, context) => card === context.source && card.isCharacter() && card.hasCardUnder(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((card, context) => {
                const cardsUnderCount = card.numberOfCardsUnder();

                return {
                    strength: cardsUnderCount,
                    willpower: cardsUnderCount,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0
                };
            })
        });
    }
}

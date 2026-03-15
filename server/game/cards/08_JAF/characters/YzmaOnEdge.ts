import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WHY DO WE EVEN HAVE THAT LEVER? When you play this character, if you have a card named Pull the Lever! in your discard, you may search your deck for a card named Wrong Lever! and reveal that card to all players. Put that card into your hand and shuffle your deck.
export default class YzmaOnEdge extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '68_JAF',
            internalName: 'yzma_on edge',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WHY DO WE EVEN HAVE THAT LEVER?] When you play this character, if you have a card named Pull the Lever! in your discard, you may search your deck for a card named Wrong Lever! and reveal that card to all players. Put that card into your hand and shuffle your deck.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.player.discardZone.getCards().some((card) => card.title.toLowerCase() === 'pull the lever!'),
                onTrue: AbilityHelper.immediateEffects.entireDeckSearch({ cardCondition: (card) => card.title.toLowerCase() === 'wrong lever!',
                    selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                    shuffleWhenDone: true }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}


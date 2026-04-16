import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Rejected Toys\ For each Toy character card in your discard, you pay 1 {I} less to play this character. \Repurposed\ When you play this character, put all Toy character cards from your discard on the bottom of your deck in any order.

export default class BouncingDuckySidSToy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '120_WIL',
            internalName: 'bouncing ducky_sid\'s toy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[Rejected Toys] For each Toy character card in your discard, you pay 1 less to play this character.',
            amount: (_card, player) => player.getDiscardCards({ condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Toy) }).length,
        });

        registrar.addWhenPlayedAbility({
            title: '[Repurposed] When you play this character, put all Toy character cards from your discard on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.displayCardsForOrdering((context) => ({
                displayCards: context.player.getDiscardCards({ condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Toy) }),
                source: context.source,
                activePromptTitle: 'Choose the order to put Toy characters on the bottom of your deck',
                orderedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({}),
            })),
        });
    }
}

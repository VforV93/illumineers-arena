import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Gather the Party\ You can have other Hunny characters in your deck regardless of ink type. \Magical Summons\ When you play this character, you may search your deck for a Hunny card, reveal it, and put it in your hand. If you do, shuffle your deck.

export default class ChristopherRobinHunnySage extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '61_ATV',
            internalName: 'christopher robin_hunny sage',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        // [Gather the Party] is a deckbuilding rule with no in-play effect.
        registrar.addWhenPlayedAbility({
            title: '[Magical Summons] When you play this character, you may search your deck for a Hunny card, reveal it, and put it in your hand. If you do, shuffle your deck.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                cardCondition: (card) => card.hasSomeSubtype(Subtype.Hunny),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                shuffleWhenDone: true,
            }),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype, TargetMode } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class WoodyLeaderOfTheToys extends CharacterCard {
    protected override getImplementationId () {
        return { id: '14_WIL', internalName: 'woody_leader of the toys' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Let\'s Go Home] When you play this character, look at the top 4 cards of your deck. You may reveal a Toy character card or a location card named Andy\'s Room and put it into your hand. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo, canChooseFewer: true, revealSelected: true,
                searchCount: 4, selectCount: 1,
                cardCondition: (card) => (card.isCharacter() && card.hasSomeSubtype(Subtype.Toy)) || (card.isLocation() && card.hasName('Andy\'s Room')),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: true,
            }),
        });
    }
}

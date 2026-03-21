import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class BaymaxUpgradedRobot extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '175_ARI',
            internalName: 'baymax_upgraded robot',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ADVANCED SCANNER] When you play this character, look at the top 4 cards of your deck. You may reveal a Floodborn character card and put it into your hand. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: 4,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Floodborn),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({}),
                orderRemainingCards: true,
            })
        });
    }
}

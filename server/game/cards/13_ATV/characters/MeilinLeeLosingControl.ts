import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype, TargetMode } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Red Panda Power\ When you play this character, look at the top 4 cards of your deck. You may reveal a Red Panda character card or a song card and put it into your hand. Put the rest on the bottom of your deck in any order.

export default class MeilinLeeLosingControl extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '16_ATV',
            internalName: 'meilin lee_losing control',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Red Panda Power] When you play this character, look at the top 4 cards of your deck. You may reveal a Red Panda character card or a song card and put it into your hand. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: 4,
                cardCondition: (card) => (card.isCharacter() && card.hasSomeSubtype(Subtype.RedPanda)) || card.hasSomeSubtype(Subtype.Song),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: true,
            }),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class MulanConsiderateDiplomat extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '142_FAB',
            internalName: 'mulan_considerate diplomat',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[IMPERIAL INVITATION] Whenever this character quests, look at the top 4 cards of your deck. You may reveal a Princess character card and put it into your hand. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: 4,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Princess),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                orderRemainingCards: true,
            })
        });
    }
}

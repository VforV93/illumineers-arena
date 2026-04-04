import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class FredGiantSized extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '98_JAF',
            internalName: 'fred_giant-sized',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[I LIKE WHERE THIS IS HEADING] Whenever this character quests, reveal cards from the top of your deck until you reveal a Floodborn character card. Put that card into your hand and shuffle the rest into your deck.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: false,
                revealSelected: true,
                selectCount: 1,
                searchCount: -1,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Floodborn),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                shuffleWhenDone: true
            })
        });
    }
}

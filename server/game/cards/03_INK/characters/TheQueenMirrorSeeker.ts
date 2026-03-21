import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

const LOOK_AND_REORDER_TOP = 3;

// rules_text: CALCULATING AND VAIN Whenever this character quests, you may look at the top 3 cards of your deck and put them back in any order.
export default class TheQueenMirrorSeeker extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '156_INK',
            internalName: 'the queen_mirror seeker',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: 'Whenever this character quests, you may look at the top 3 cards of your deck and put them back in any order.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.displayCardsForOrdering((context) => ({
                orderCount: LOOK_AND_REORDER_TOP,
                source: context.source,
                activePromptTitle: 'Put the cards back on top of your deck in any order',
                orderedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                reverseOrderedCardsImmediateEffectTargets: true,
            })),
        });
    }
}

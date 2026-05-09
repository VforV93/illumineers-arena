// rules_text: GIVE ME TIME TO THINK When you play this character and when he leaves play, look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MerlinTurtle extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '38_SSK',
            internalName: 'merlin_turtle',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[GIVE ME TIME TO THINK]',
            text: 'When you play this character and when he leaves play, look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.'
        });

        registrar.addWhenPlayedAbility({
            title: '[GIVE ME TIME TO THINK] When you play this character, look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.',
            hideFromPanel: true,
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: false,
                revealSelected: false,
                selectCount: 1,
                searchCount: 2,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
            }),
        });

        registrar.addTriggeredAbility({
            title: '[GIVE ME TIME TO THINK] When he leaves play, look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.',
            hideFromPanel: true,
            when: {
                [EventName.OnCardLeavesPlay]: (event, context) => event.card === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: false,
                revealSelected: false,
                selectCount: 1,
                searchCount: 2,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
            }),
        });
    }
}

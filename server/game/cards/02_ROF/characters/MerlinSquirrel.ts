import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LOOK BEFORE YOU LEAP When you play this character and when he leaves play, look at the top card of your deck. Put it on either the top or the bottom of your deck.
// flavor_text: You can't always trust to luck, boy.

export default class MerlinSquirrel extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '54_ROF',
            internalName: 'merlin_squirrel',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[LOOK BEFORE YOU LEAP]',
            text: 'When you play this character and when he leaves play, look at the top card of your deck. Put it on either the top or the bottom of your deck.'
        });

        registrar.addWhenPlayedAbility({
            title: '[LOOK BEFORE YOU LEAP] When you play this character, look at the top card of your deck. Put it on either the top or the bottom of your deck.',
            hideFromPanel: true,
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: false,
                revealSelected: false,
                selectCount: 1,
                searchCount: 1,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
            }),
        });

        registrar.addTriggeredAbility({
            title: '[LOOK BEFORE YOU LEAP] When he leaves play, look at the top card of your deck. Put it on either the top or the bottom of your deck.',
            hideFromPanel: true,
            when: {
                [EventName.OnCardLeavesPlay]: (event, context) => event.card === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: false,
                revealSelected: false,
                selectCount: 1,
                searchCount: 1,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
            }),
        });
    }
}

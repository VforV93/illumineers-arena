import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HOPPITY HIP! When you play this character and when he leaves play, you may draw a card.
// flavor_text: It was turning out to be a bad hare day.

export default class MerlinRabbit extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '52_ROF',
            internalName: 'merlin_rabbit',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[HOPPITY HIP!]',
            text: 'When you play this character and when he leaves play, you may draw a card.'
        });

        registrar.addWhenPlayedAbility({
            title: '[HOPPITY HIP!] When you play this character, you may draw a card.',
            hideFromPanel: true,
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });

        registrar.addTriggeredAbility({
            title: '[HOPPITY HIP!] When he leaves play, you may draw a card.',
            hideFromPanel: true,
            optional: true,
            when: {
                [EventName.OnCardLeavesPlay]: (event, context) => event.card === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}

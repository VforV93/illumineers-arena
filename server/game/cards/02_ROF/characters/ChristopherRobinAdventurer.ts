import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WE'LL ALWAYS BE TOGETHER Whenever you ready this character, if you have 2 or more other characters in play, gain 2 lore.
// flavor_text: Look, Pooh! Have you ever seen anything so grand? —Christopher Robin

export default class ChristopherRobinAdventurer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '2_ROF',
            internalName: 'christopher robin_adventurer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[WE\'LL ALWAYS BE TOGETHER] Whenever you ready this character, if you have 2 or more other characters in play, gain 2 lore.',
            when: {
                [EventName.OnCardReadied]: (event, context) =>
                    event.card === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.source.controller.getPlayCharacters({
                        condition: (card) => card !== context.source,
                    }).length >= 2,
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

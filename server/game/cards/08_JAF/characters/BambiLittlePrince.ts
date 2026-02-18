import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SAY HELLO When you play this character, gain 1 lore. KIND OF BASHFUL When an opponent plays a character, return this character to your hand.
export default class BambiLittlePrince extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '63_JAF',
            internalName: 'bambi_little prince',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SAY HELLO] When you play this character, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
        });

        registrar.addTriggeredAbility({
            title: '[KIND OF BASHFUL] When an opponent plays a character, return this character to your hand.',
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.card.controller === context.source.owner.opponent && event.card.isCharacter(),
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand((context) => ({
                target: context.source,
            })),
        });
    }
}


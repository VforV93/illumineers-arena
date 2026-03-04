// rules_text: REFRESHING BREAK Whenever you ready this character, gain 1 lore for each 1 damage on him.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class WreckItRalphDemolitionDude extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '104_SSK',
            internalName: 'wreck-it ralph_demolition dude',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[REFRESHING BREAK] Whenever you ready this character, gain 1 lore for each 1 damage on him.',
            when: {
                [EventName.OnCardReadied]: (event, context) => event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                type: GainLoreType.Other,
                loreAmount: context.source.damage
            }))
        });
    }
}

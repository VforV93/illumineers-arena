import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: A MARVELOUS PERFORMANCE Whenever you play an action while this character is exerted, gain 1 lore.
// flavor_text: Why stop the show when you can simply steal it?

export default class RatiganNefariousCriminal extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '143_ARI',
            internalName: 'ratigan_nefarious criminal',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[A MARVELOUS PERFORMANCE] Whenever you play an action while this character is exerted, gain 1 lore.',
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.card.controller === context.player &&
                    event.card.isAction() &&
                    context.source.exerted === true
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 1,
                type: GainLoreType.Other
            })
        });
    }
}

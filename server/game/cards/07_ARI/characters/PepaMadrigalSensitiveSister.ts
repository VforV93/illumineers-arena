import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, PlayType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CLEAR SKIES, CLEAR SKIES Whenever one or more of your characters sings a song, gain 1 lore.
// flavor_text: Archazia's calming presence helped Pepa dispel her dark mood.

export default class PepaMadrigalSensitiveSister extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '37_ARI',
            internalName: 'pepa madrigal_sensitive sister',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[CLEAR SKIES, CLEAR SKIES] Whenever one or more of your characters sings a song, gain 1 lore.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.player &&
                    event.card.isSong() &&
                    (event.playType === PlayType.PlayFromHandSing ||
                        event.playType === PlayType.PlayFromHandSingTogether)
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 1,
                type: GainLoreType.Other
            })
        });
    }
}

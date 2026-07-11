import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Mystical Boon\ Whenever you play this or another Floodborn character, gain 1 lore.

export default class HeraCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '55_ATV',
            internalName: 'hera_created by the vine',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Mystical Boon] When you play this character, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
        });

        registrar.addTriggeredAbility({
            title: '[Mystical Boon] Whenever you play another Floodborn character, gain 1 lore.',
            when: { onCardPlayed: (event, context) =>
                event.card !== context.source &&
                event.card.isCharacter() &&
                event.card.hasSomeSubtype(Subtype.Floodborn) &&
                event.player === context.source.controller
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
        });
    }
}

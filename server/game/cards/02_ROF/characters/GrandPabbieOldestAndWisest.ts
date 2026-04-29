import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ANCIENT INSIGHT Whenever you remove 1 or more damage from one of your characters, gain 2 lore.
export default class GrandPabbieOldestAndWisest extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '148_ROF',
            internalName: 'grand pabbie_oldest and wisest',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ANCIENT INSIGHT] Whenever you remove 1 or more damage from one of your characters, gain 2 lore.',
            when: {
                [EventName.OnDamageHealed]: (event, context) =>
                    event.isRemoving &&
                    event.player === context.source.controller &&
                    event.card?.isCharacter() &&
                    event.card.controller === context.source.controller &&
                    event.damageHealed >= 1,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
        });
    }
}

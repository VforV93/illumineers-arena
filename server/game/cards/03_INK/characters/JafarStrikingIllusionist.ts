import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Jafar.) Evasive (Only characters with Evasive can challenge this character.) POWER BEYOND MEASURE During your turn, while this character is exerted, whenever you draw a card, gain 1 lore.

export default class JafarStrikingIllusionist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '42_INK',
            internalName: 'jafar_striking illusionist',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[POWER BEYOND MEASURE] During your turn, while this character is exerted, whenever you draw a card, gain 1 lore.',
            when: {
                onCardsDrawn: (event, context) =>
                    event.player === context.source.controller &&
                    context.game.actionPhaseActivePlayer === context.source.controller &&
                    context.source.exerted,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 1,
                type: GainLoreType.Other,
            }),
        });
    }
}

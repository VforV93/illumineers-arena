// rules_text: HELPFUL SUPPLIES At the start of your turn, If you have an item in play, gain 1 lore. PERFECT DIRECTIONS At the start of your turn, if you have a location in play, gain 1 lore.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PachaEmperorsGuide extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '143_SSK',
            internalName: 'pacha_emperor\'s guide',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[HELPFUL SUPPLIES] At the start of your turn, if you have an item in play, gain 1 lore.',
            when: {
                onSetPhase: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    context.source.owner.getPlayItems().length > 0
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 })
        });

        registrar.addTriggeredAbility({
            title: '[PERFECT DIRECTIONS] At the start of your turn, if you have a location in play, gain 1 lore.',
            when: {
                onSetPhase: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    context.source.owner.getPlayLocations().length > 0
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 })
        });
    }
}

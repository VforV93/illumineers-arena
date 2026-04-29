import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SEEK THE HEART During your turn, whenever this character banishes another character in a challenge, you gain 2 lore.
// flavor_text: Maui: Ever defeat a lava monster? Moana: No. Have you?

export default class TeKaHeartless extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '192_TFC',
            internalName: 'te ka_heartless',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SEEK THE HEART] During your turn, whenever this character banishes another character in a challenge, you gain 2 lore.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source &&
                    event.defeatSource.attack.targets[0]?.isCharacter(),
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 2,
                type: GainLoreType.Other,
            }),
        });
    }
}

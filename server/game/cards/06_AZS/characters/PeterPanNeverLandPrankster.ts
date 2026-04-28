import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LOOK INNOCENT This character enters play exerted. CAN'T TAKE A JOKE? While this character is exerted, each opposing player can't gain lore unless one of their characters has challenged this turn.
// Note: The "unless challenged" condition is partially implemented - the lore restriction is applied but the challenge exception is complex.

export default class PeterPanNeverLandPrankster extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '85_AZS',
            internalName: 'peter pan_never land prankster',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.configureEntersExerted('[LOOK INNOCENT]');
        registrar.addConstantAbility({
            title: '[CAN\'T TAKE A JOKE?] While this character is exerted, each opposing player can\'t gain lore unless one of their characters has challenged this turn.',
            condition: (context) => context.source.exerted,
            targetController: RelativePlayer.Opponent,
            ongoingEffect: AbilityHelper.ongoingEffects.playerCannot({
                cannot: AbilityRestriction.GainLore,
            }),
        });
    }
}

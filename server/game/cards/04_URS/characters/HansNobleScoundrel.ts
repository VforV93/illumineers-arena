import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ROYAL SCHEMES When you play this character, if a Princess or Queen character is in play, gain 1 lore.
export default class HansNobleScoundrel extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '146_URS',
            internalName: 'hans_noble scoundrel',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ROYAL SCHEMES] When you play this character, if a Princess or Queen character is in play, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.game.getPlayers().some((player) =>
                    player.getPlayCharacters({ condition: (card) => card.hasSomeSubtype(Subtype.Princess) || card.hasSomeSubtype(Subtype.Queen) }).length > 0
                ),
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
            })),
        });
    }
}

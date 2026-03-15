import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HAVE A LITTLE FAITH If you have an Ally character in play, you pay 2 less to play this character.
// flavor_text: We'll reach the top of this tower in no time if we work together, darling.

export default class MissBiancaUnwaveringAgent extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '195_ARI',
            internalName: 'miss bianca_unwavering agent',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[HAVE A LITTLE FAITH] If you have an Ally character in play, you pay 2 <INK_COST> less to play this character.',
            amount: (_card, player) =>
                (player.getPlayCharacters({
                    condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Ally)
                }).length > 0
                    ? 2
                    : 0)
        });
    }
}

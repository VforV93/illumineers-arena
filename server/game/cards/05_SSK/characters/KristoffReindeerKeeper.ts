// rules_text: SONG OF THE HERD For each song card in your discard, you pay 1 less to play this character.

import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KristoffReindeerKeeper extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '13_SSK',
            internalName: 'kristoff_reindeer keeper',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[SONG OF THE HERD] For each song card in your discard, you pay 1 less to play this character.',
            amount: (_card, player) => player.getDiscardCards({ condition: (c) => c.isSong() }).length,
        });
    }
}

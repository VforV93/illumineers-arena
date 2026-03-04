// rules_text: CLEAR THE PATH For each exerted character opponents have in play, you pay 1 less to play this character.

import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class OlafHappyPassenger extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '50_SSK',
            internalName: 'olaf_happy passenger',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[CLEAR THE PATH] For each exerted character opponents have in play, you pay 1 less to play this character.',
            amount: (_card, player) => player.opponent.getPlayCharacters({ condition: (c) => c.isCharacter() && c.exerted }).length,
        });
    }
}

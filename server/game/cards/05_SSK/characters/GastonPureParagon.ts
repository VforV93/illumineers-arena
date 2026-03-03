// rules_text: A MAN AMONG MEN! For each damaged character you have in play, you pay 2 less to play this character. Rush

import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GastonPureParagon extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '119_SSK',
            internalName: 'gaston_pure paragon',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[A MAN AMONG MEN!] For each damaged character you have in play, you pay 2 <INK_COST> less to play this character.',
            amount: (_card, player) => player.getPlayCharacters({ condition: (card) => card.isCharacter() && card.damage > 0 }).length * 2,
        });
    }
}

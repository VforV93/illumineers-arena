// rules_text: TAG ME IN! For each 1 damage on opposing characters, you pay 1 less to play this character.

import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RobinHoodTimelyContestant extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '69_SSK',
            internalName: 'robin hood_timely contestant',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[TAG ME IN!] For each 1 damage on opposing characters, you pay 1 less to play this character.',
            amount: (_card, player) => player.opponent.getPlayCharacters().reduce((total, c) => total + c.damage, 0),
        });
    }
}

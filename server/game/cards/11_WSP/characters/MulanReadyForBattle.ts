import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MulanReadyForBattle extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '108_WSP',
            internalName: 'mulan_ready for battle'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[NOBLE SPIRIT] If you have a character in play with damage, you pay 1<INK_COST> less to play this character.',
            condition: (context) => context.player.hasSomePlayCharacter({
                condition: (card) => card.isCharacter() && card.damage > 0
            }),
            amount: 1
        });

        registrar.addDecreaseCostAbility({
            title: '[FIGHTING SPIRIT] If you have a character in play with 5 or more, you pay 1<INK_COST> less to play this character.',
            condition: (context) => context.player.hasSomePlayCharacter({
                condition: (card) => card.isCharacter() && card.getStrength() >= 5
            }),
            amount: 1
        });
    }
}

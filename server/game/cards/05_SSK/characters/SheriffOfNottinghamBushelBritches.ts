// rules_text: EVERY LITTLE BIT HELPS For each item you have in play, you pay 1 less to play this character. Support

import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class SheriffOfNottinghamBushelBritches extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '145_SSK',
            internalName: 'sheriff of nottingham_bushel britches',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[EVERY LITTLE BIT HELPS] For each item you have in play, you pay 1 less to play this character.',
            amount: (_card, player) => player.getPlayItems().length,
        });
    }
}

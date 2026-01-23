import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GrammaTalaConnectedToNature extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '148_WSP',
            internalName: 'gramma tala_connected to nature'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[ANCESTORS\' GIFT] For each card in your inkwell, you pay 1 <INK_COST> less to play this character.',
            amount: (_card, player) => player.inkwell.length
        });
    }
}

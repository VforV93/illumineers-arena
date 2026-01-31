import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ChristopherRobinJoiningTheFun extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '55_WSP',
            internalName: 'christopher robin_joining the fun',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[UNDERDOG] If this is your first turn and you\'re not the first player, you pay 1 <INK_COST> less to play this character.',
            condition: (context) => context.game.roundNumber === 1 && context.player.opponent === context.game.initialFirstPlayer,
            amount: 1,
        });
    }
}

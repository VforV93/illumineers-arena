import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LOOKING FOR LUNCH During your turn, this character gains Evasive while a Pirate character is in play. (They can challenge characters with Evasive.)
// flavor_text: I say, Captain, do you hear something? —Peter Pan

export default class TickTockRelentlessCrocodile extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '191_ARI',
            internalName: 'tick-tock_relentless crocodile',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[LOOKING FOR LUNCH] During your turn, this character gains Evasive while a Pirate character is in play.',
            condition: (context) => {
                const player = context.player;
                const selfPirates = player.getPlayCharacters({
                    condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate)
                });
                const oppPirates = player.opponent.getPlayCharacters({
                    condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate)
                });
                return context.game.actionPhaseActivePlayer === player && (selfPirates.length + oppPirates.length) > 0;
            },
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({
                keyword: KeywordName.Evasive
            })
        });
    }
}

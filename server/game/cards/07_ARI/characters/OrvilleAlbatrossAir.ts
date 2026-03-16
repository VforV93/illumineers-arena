import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WELCOME ABOARD, FOLKS During your turn, while you have a character named Miss Bianca or Bernard in play, this character gains Evasive. (They can challenge characters with Evasive.)
// flavor_text: Doesn't he fly beautifully? —Miss Bianca

export default class OrvilleAlbatrossAir extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '194_ARI',
            internalName: 'orville_albatross air',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[WELCOME ABOARD, FOLKS] During your turn, while you have a character named Miss Bianca or Bernard in play, this character gains Evasive.',
            condition: (context) =>
                context.game.actionPhaseActivePlayer === context.source.owner &&
                (context.player.hasCardInPlayWithTitle('Miss Bianca', CardType.Character) ||
                  context.player.hasCardInPlayWithTitle('Bernard', CardType.Character)),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
        });
    }
}

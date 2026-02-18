import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: BEST MATES If you have a character named Monterey Jack in play, you pay 1 less to play this character. BURST OF SPEED During your turn, this character gains Evasive.
export default class ZipperFlyingRanger extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '192_JAF',
            internalName: 'zipper_flying ranger',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[BEST MATES] If you have a character named Monterey Jack in play, you pay 1 less to play this character.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Monterey Jack', CardType.Character),
            amount: 1,
        });

        registrar.addConstantAbility({
            title: '[BURST OF SPEED] During your turn, this character gains Evasive.',
            condition: (context) => context.source.owner === context.game.actionPhaseActivePlayer,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive }),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RobinHoodUnrivaledArcher extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '157_TFC',
            internalName: 'robin hood_unrivaled archer'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[FEED THE POOR] When you play this character, if an opponent has more cards in their hand than you, draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.hand.length > context.player.hand.length,
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });

        registrar.addConstantAbility({
            title: '[GOOD SHOT] During your turn, this character gains Evasive.',
            condition: (context) => context.source.owner === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive)
        });
    }
}

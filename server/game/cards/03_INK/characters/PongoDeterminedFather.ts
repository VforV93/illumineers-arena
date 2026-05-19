import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PongoDeterminedFather extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '19_INK',
            internalName: 'pongo_determined father',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[TWILIGHT BARK] 2 <INK_COST> — Once per turn, reveal the top card of your deck. If it\'s a character card, put it into your hand. Otherwise, put it on the bottom of your deck.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(2)],
            limit: this.game.abilityLimit.perRound(1),
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.reveal((context) => ({
                    target: context.player.getTopCardOfDeck(),
                    promptedPlayer: RelativePlayer.Opponent,
                    activePromptTitle: 'Top card revealed'
                })),
                AbilityHelper.immediateEffects.conditional((context) => ({
                    condition: () => (context.player.getTopCardOfDeck()?.isCharacter()) ?? false,
                    onTrue: AbilityHelper.immediateEffects.moveSpecificCard((ctx) => ({
                        target: ctx.player.getTopCardOfDeck()
                    })),
                    onFalse: AbilityHelper.immediateEffects.moveToBottomOfDeck((ctx) => ({
                        target: ctx.player.getTopCardOfDeck()
                    }))
                }))
            ])
        });
    }
}

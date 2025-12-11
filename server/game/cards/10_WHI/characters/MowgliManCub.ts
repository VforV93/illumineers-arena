import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class MowgliManCub extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '19_WHI',
            internalName: 'mowgli_man cub'
        };
    }

    public override setupCardAbilities() {
        this.addWhenPlayedAbility({
            title: '[HAVE A BETTER LOOK] When you play this character, chosen opponent reveals their hand and discards a non-character card of their choice.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player.opponent,
                    cardCondition: (card) => !card.isCharacter(),
                    amount: 1
                }))
            ])
        });
    }
}

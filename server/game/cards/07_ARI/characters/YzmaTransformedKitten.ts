import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I WIN When this character is banished, if you have more cards in your hand than each opponent, you may return this card to your hand.
// flavor_text: Yes, I've already finished this course. I'm still going to bounce a few more times.

export default class YzmaTransformedKitten extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '59_ARI',
            internalName: 'yzma_transformed kitten',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[I WIN] When this character is banished, if you have more cards in your hand than each opponent, you may return this card to your hand.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.player.hand.length >
                    context.player.opponent.hand.length,
                onTrue: AbilityHelper.immediateEffects.optional({
                    title: 'Return this card to your hand?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.returnToHand()
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}

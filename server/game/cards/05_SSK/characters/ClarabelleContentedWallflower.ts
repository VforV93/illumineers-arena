import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { RelativePlayer } from '../../../core/Constants';

export default class ClarabelleContentedWallflower extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '90_SSK',
            internalName: 'clarabelle_contented wallflower'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ONE STEP BEHIND] When you play this character, if an opponent has more cards in their hand than you, you may draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.hand.length > context.player.hand.length,
                onTrue: AbilityHelper.immediateEffects.optional({
                    title: 'Draw a card?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 })
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

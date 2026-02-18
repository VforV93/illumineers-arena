import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { RelativePlayer } from '../../../core/Constants';

// rules_text: GOLLY! When you play this character, if an opponent has more cards in their hand than you, you may draw a card.
export default class GadgetHackwrenchQuirkyScientist extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '99_JAF',
            internalName: 'gadget hackwrench_quirky scientist',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[GOLLY!] When you play this character, if an opponent has more cards in their hand than you, you may draw a card.',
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

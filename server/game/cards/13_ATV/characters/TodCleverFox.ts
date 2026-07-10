import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Problem Solving\ When you play this character, draw 2 cards, then choose and discard a card.
// flavor_text: “This would be a lot easier if these vines tasted better.”

export default class TodCleverFox extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '81_ATV',
            internalName: 'tod_clever fox',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Problem Solving] When you play this character, draw 2 cards, then choose and discard a card.',
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 }),
            then: {
                title: 'Discard a card.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 1,
                })),
            },
        });
    }
}

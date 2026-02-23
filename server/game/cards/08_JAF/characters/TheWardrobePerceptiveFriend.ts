import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I HAVE JUST THE THING! , Choose and discard an item card — Draw 2 cards.
export default class TheWardrobePerceptiveFriend extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '160_JAF',
            internalName: 'the wardrobe_perceptive friend',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I HAVE JUST THE THING!] <EXERT>, Choose and discard an item card — Draw 2 cards.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.discardCardFromOwnHand({ cardTypeFilter: CardType.Item })],
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 })
        });
    }
}

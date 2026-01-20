import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class GenieWishFulfilled extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '53_AZS',
            internalName: 'genie_wish fulfilled',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addWhenPlayedAbility({
            title: '[WHAT COMES NEXT?] When you play this character, draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}
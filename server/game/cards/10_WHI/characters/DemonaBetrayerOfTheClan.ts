import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

export default class DemonaBetrayerOfTheClan extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '40_WHI',
            internalName: 'demona_betrayer of the clan'
        };
    }


    public override setupCardAbilities(registrar) {
        registrar.addConstantAbility({
            title: '[STONE BY DAY] If you have 3 or more cards in your hand, this character can\'t ready.',
            matchTarget: (card, context) => card === context.source && card.owner.hand.length >= 3,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.Ready
            })
        });
    }
}
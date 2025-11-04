import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, Duration } from '../../../core/Constants';

export default class MonstroInfamousWhale extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '64_JAF',
            internalName: 'monstro_infamous whale'
        };
    }

    public override setupCardAbilities() {
        this.addActionAbility({
            title: '[FULL BREACH] Choose and discard a card — Ready this character. He can\'t quest for the rest of this turn.',
            cost: [AbilityHelper.costs.discardCardFromOwnHand()],
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.ready(),
                AbilityHelper.immediateEffects.cardLastingEffect({
                    duration: Duration.UntilEndOfRound,
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.Quest
                    })
                })
            ])
        });
    }
}
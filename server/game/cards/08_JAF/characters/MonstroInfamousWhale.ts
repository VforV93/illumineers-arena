import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

export default class MonstroInfamousWhale extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '64_JAF',
            internalName: 'monstro_infamous whale'
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addActionAbility({
            title: '[FULL BREACH] Choose and discard a card — Ready this character. He can\'t quest for the rest of this turn.',
            cost: [AbilityHelper.costs.discardCardFromOwnHand()],
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.ready(),
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.Quest
                    })
                })
            ])
        });
    }
}
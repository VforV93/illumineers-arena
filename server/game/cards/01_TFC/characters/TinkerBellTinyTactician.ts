import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';


export default class TinkerBellTinyTactician extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '194_TFC',
            internalName: 'tinker bell_tiny tactician',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addActionAbility({
            title: '[BATTLE PLANS] <EXERT> — Draw a card, then choose and discard a card.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.draw({
                amount: 1
            }),
            ifYouDo: {
                title: 'Discard a card',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand(
                    (context) => ({
                        target: context.player,
                        amount: 1
                    })
                )
            }
        });
    }
}



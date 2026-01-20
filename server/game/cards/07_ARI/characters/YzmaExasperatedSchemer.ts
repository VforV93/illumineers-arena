import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class YzmaExasperatedSchemer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '101_ARI',
            internalName: 'yzma_exasperated schemer'
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addWhenPlayedAbility({
            title: '[HOW SHALL I DO IT?] When you play this character, you may draw a card, then choose and discard a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw(),
            ifYouDo: {
                title: 'Choose and discard a card',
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

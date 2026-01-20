import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class UrsulaDeceiver extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '90_INK',
            internalName: 'ursula_deceiver'
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addWhenPlayedAbility({
            title: '[YOU\'LL NEVER EVEN MISS IT] When you play this character, chosen opponent reveals their hand and discards a song card of your choice.',
            immediateEffect: AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                target: context.player.opponent.hand,
                canChooseFewer: false,
                immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
                cardCondition: (card) => card.isSong()
            }))
        });
    }
}

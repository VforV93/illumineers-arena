import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class DocBoldKnight extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '193_SSK',
            internalName: 'doc_bold knight'
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addWhenPlayedAbility({
            title: '[DRASTIC MEASURES] When you play this character, you may discard your hand to draw 2 cards.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.discardEntireHand((context) => ({ target: context.player })),
            ifYouDo: {
                title: 'Draw 2 cards',
                immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 })
            }
        });
    }
}

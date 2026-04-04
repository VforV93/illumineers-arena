import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KronkLaidBack extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '63_ARI',
            internalName: 'kronk_laid back',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addReplacementEffectAbility({
            title: '[I\'M LOVIN\' THIS] If an effect would cause you to discard one or more cards, you don\'t discard.',
            when: {
                onCardsDiscardedFromHand: (event, context) =>
                    event.player === context.source.controller
            },
            replaceWith: {
                effect: 'prevent the discard'
            }
        });
    }
}

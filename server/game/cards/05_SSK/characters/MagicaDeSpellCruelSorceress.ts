import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MagicaDeSpellCruelSorceress extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '53_SSK',
            internalName: 'magica de spell_cruel sorceress',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addReplacementEffectAbility({
            title: '[PLAYING WITH POWER] During opponents\' turns, if an effect would cause you to discard one or more cards from your hand, you don\'t discard.',
            when: {
                onCardsDiscardedFromHand: (event, context) =>
                    event.player === context.source.controller &&
                    context.game.actionPhaseActivePlayer !== context.source.controller
            },
            replaceWith: {
                effect: 'prevent the discard'
            }
        });
    }
}

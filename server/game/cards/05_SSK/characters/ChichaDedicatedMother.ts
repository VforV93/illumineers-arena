// rules_text: Support ONE ON THE WAY During your turn, when you put a card into your inkwell, if it's the second card you've put into your inkwell this turn, you may draw a card.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsInkedThisTurnWatcher } from '../../../stateWatchers/CardsInkedThisTurnWatcher';

export default class ChichaDedicatedMother extends CharacterCard {
    private cardsInkedWatcher: CardsInkedThisTurnWatcher;

    protected override getImplementationId() {
        return {
            id: '146_SSK',
            internalName: 'chicha_dedicated mother',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsInkedWatcher = AbilityHelper.stateWatchers.cardsInkedThisTurn(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ONE ON THE WAY] During your turn, when you put a card into your inkwell, if it\'s the second card you\'ve put into your inkwell this turn, you may draw a card.',
            optional: true,
            when: {
                onCardInked: (event, context) => {
                    if (event.player !== context.player || context.source.owner !== context.game.actionPhaseActivePlayer) {
                        return false;
                    }
                    const inkedByPlayer = this.cardsInkedWatcher.getCurrentValue().filter((e) => e.player === context.player);
                    // Require exactly 2 inked AND this event's card to be the second one. That way we trigger only
                    // when this is genuinely "the second card you've put into your inkwell" and not in the pre-resolution
                    // pass of a later sequential step (e.g. Perdita inking 3+ puppies) where the watcher still has 2.
                    return inkedByPlayer.length === 2 && inkedByPlayer[1].card === event.card;
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}

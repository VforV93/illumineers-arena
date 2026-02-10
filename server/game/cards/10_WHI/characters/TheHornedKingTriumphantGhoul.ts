import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsLeftDiscardThisTurnWatcher } from '../../../stateWatchers/CardsLeftDiscardThisTurnWatcher';

// rules_text: GRAND MACHINATIONS During your turn, if 1 or more cards have left a player's discard this turn, this character gets +2 <LORE>.
// flavor_text: Only moments away from victory.

export default class TheHornedKingTriumphantGhoul extends CharacterCard {
    private cardsLeftDiscardWatcher: CardsLeftDiscardThisTurnWatcher;

    protected override getImplementationId () {
        return {
            id: '49_WHI',
            internalName: 'the horned king_triumphant ghoul',
        };
    }

    protected override setupStateWatchers (registrar: StateWatcherRegistrar): void {
        this.cardsLeftDiscardWatcher = AbilityHelper.stateWatchers.cardsLeftDiscardThisTurn(registrar, this);
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[GRAND MACHINATIONS] During your turn, if 1 or more cards have left a player\'s discard this turn, this character gets +2 <LORE>.',
            condition: (context) =>
                context.game.actionPhaseActivePlayer === context.source.owner &&
                this.cardsLeftDiscardWatcher.someCardLeftDiscard(),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 2,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}

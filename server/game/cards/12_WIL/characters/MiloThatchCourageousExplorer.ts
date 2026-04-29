import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutIntoDiscardThisTurnWatcher } from '../../../stateWatchers/CardsPutIntoDiscardThisTurnWatcher';

// rules_text: \Fascinating Discovery\ During your turn, if 2 or more cards were put into your discard this turn, this character gets +1 {L}.

export default class MiloThatchCourageousExplorer extends CharacterCard {
    private cardsPutIntoDiscardThisTurnWatcher: CardsPutIntoDiscardThisTurnWatcher;

    protected override getImplementationId () {
        return {
            id: '108_WIL',
            internalName: 'milo thatch_courageous explorer',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPutIntoDiscardThisTurnWatcher = AbilityHelper.stateWatchers.cardsPutIntoDiscardThisTurn(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Fascinating Discovery] During your turn, if 2 or more cards were put into your discard this turn, this character gets +1 <LORE>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) =>
                context.game.actionPhaseActivePlayer === context.source.owner &&
                this.cardsPutIntoDiscardThisTurnWatcher.countCardsEnteredDiscard(
                    (entry) => entry.owner === context.source.owner
                ) >= 2,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
        });
    }
}

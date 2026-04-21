import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutIntoDiscardThisTurnWatcher } from '../../../stateWatchers/CardsPutIntoDiscardThisTurnWatcher';

// rules_text: \Crisis Management\ If 2 or more cards were put into your discard this turn, you pay 2 {I} less to play this character.
// flavor_text: "Once again, I find myself cleaning up someone else's mess."

export default class HelgaSinclairNoBackupNeeded extends CharacterCard {
    private cardsPutIntoDiscardThisTurnWatcher: CardsPutIntoDiscardThisTurnWatcher;

    protected override getImplementationId () {
        return {
            id: '73_WIL',
            internalName: 'helga sinclair_no backup needed',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPutIntoDiscardThisTurnWatcher = AbilityHelper.stateWatchers.cardsPutIntoDiscardThisTurn(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[Crisis Management] If 2 or more cards were put into your discard this turn, you pay 2 less to play this character.',
            condition: (context) =>
                this.cardsPutIntoDiscardThisTurnWatcher.countCardsEnteredDiscard(
                    (entry) => entry.owner === context.player
                ) >= 2,
            amount: 2,
        });
    }
}

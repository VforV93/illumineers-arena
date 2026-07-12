import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutIntoDiscardThisTurnWatcher } from '../../../stateWatchers/CardsPutIntoDiscardThisTurnWatcher';

// rules_text: \No Escape\ If you discarded a card this turn, this character gains <Challenger> +2 and can challenge ready characters this turn. (They get +2 {S} while challenging.)

export default class MaximusRelentlessStallion extends CharacterCard {
    private cardsPutIntoDiscardThisTurnWatcher: CardsPutIntoDiscardThisTurnWatcher;

    protected override getImplementationId () {
        return {
            id: '195_ATV',
            internalName: 'maximus_relentless stallion',
        };
    }

    public override setupStateWatchers (registrar: StateWatcherRegistrar) {
        this.cardsPutIntoDiscardThisTurnWatcher = AbilityHelper.stateWatchers.cardsPutIntoDiscardThisTurn(registrar, this);
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[No Escape]',
            text: 'If you discarded a card this turn, this character gains Challenger +2 and can challenge ready characters this turn.',
        });

        const discardedThisTurn = (context) => this.cardsPutIntoDiscardThisTurnWatcher.countCardsEnteredDiscard((entry) => entry.owner === context.source.controller) > 0;

        registrar.addConstantAbility({
            title: '[No Escape] If you discarded a card this turn, this character gains Challenger +2.',
            hideFromPanel: true,
            matchTarget: (card, context) => card === context.source,
            condition: discardedThisTurn,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
        });

        registrar.addConstantAbility({
            title: '[No Escape] If you discarded a card this turn, this character can challenge ready characters this turn.',
            hideFromPanel: true,
            matchTarget: (card, context) => card === context.source,
            condition: discardedThisTurn,
            ongoingEffect: AbilityHelper.ongoingEffects.canAttackReadyCharacters(),
        });
    }
}

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutIntoDiscardThisTurnWatcher } from '../../../stateWatchers/CardsPutIntoDiscardThisTurnWatcher';

// rules_text: \Read the Runes\ Whenever this character quests, if 2 or more cards were put into your discard this turn, you may put the top card of your deck into your inkwell facedown and exerted.

export default class KidaDiscoveringTheUnknown extends CharacterCard {
    private cardsPutIntoDiscardThisTurnWatcher: CardsPutIntoDiscardThisTurnWatcher;

    protected override getImplementationId () {
        return {
            id: '157_WIL',
            internalName: 'kida_discovering the unknown',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPutIntoDiscardThisTurnWatcher = AbilityHelper.stateWatchers.cardsPutIntoDiscardThisTurn(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Read the Runes] Whenever this character quests, if 2 or more cards were put into your discard this turn, you may put the top card of your deck into your inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    this.cardsPutIntoDiscardThisTurnWatcher.countCardsEnteredDiscard(
                        (entry) => entry.owner === context.player
                    ) >= 2,
                onTrue: AbilityHelper.immediateEffects.optional({
                    title: 'Put the top card of your deck into your inkwell?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.inkCard((ctx) => ({
                        target: ctx.player.getTopCardOfDeck(),
                    })),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

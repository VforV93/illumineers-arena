import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutIntoDiscardThisTurnWatcher } from '../../../stateWatchers/CardsPutIntoDiscardThisTurnWatcher';

// rules_text: \Eye for Value\ When you play this character, you may draw a card, then choose and discard a card. \Dirty Tricks\ At the end of your turn, if 2 or more cards were put into your discard this turn, each opponent loses 1 lore.

export default class LyleTiberiusRourkeAdventurerForHire extends CharacterCard {
    private cardsPutIntoDiscardThisTurnWatcher: CardsPutIntoDiscardThisTurnWatcher;

    protected override getImplementationId () {
        return {
            id: '87_WIL',
            internalName: 'lyle tiberius rourke_adventurer for hire',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPutIntoDiscardThisTurnWatcher = AbilityHelper.stateWatchers.cardsPutIntoDiscardThisTurn(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Eye for Value] When you play this character, you may draw a card, then choose and discard a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
            then: {
                title: 'Discard a card.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 1,
                })),
            }
        });

        registrar.addTriggeredAbility({
            title: '[Dirty Tricks] At the end of your turn, if 2 or more cards were put into your discard this turn, each opponent loses 1 lore.',
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    this.cardsPutIntoDiscardThisTurnWatcher.countCardsEnteredDiscard(
                        (entry) => entry.owner === context.source.owner
                    ) >= 2,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: -1,
                type: GainLoreType.Other,
                target: context.player.opponent,
            })),
        });
    }
}

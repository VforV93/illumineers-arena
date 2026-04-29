import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutIntoDiscardThisTurnWatcher } from '../../../stateWatchers/CardsPutIntoDiscardThisTurnWatcher';


// rules_text: <Ward> \Scholar's Gambit\ When you play this character, you may choose and discard a card to return chosen character to their player's hand. \Practical Knowledge\ At the end of your turn, if 2 or more cards were put into your discard this turn, draw a card.

export default class MiloThatchGettingHisHandsDirty extends CharacterCard {
    private cardsPutIntoDiscardThisTurnWatcher: CardsPutIntoDiscardThisTurnWatcher;

    protected override getImplementationId () {
        return {
            id: '82_WIL',
            internalName: 'milo thatch_getting his hands dirty',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPutIntoDiscardThisTurnWatcher = AbilityHelper.stateWatchers.cardsPutIntoDiscardThisTurn(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Scholar\'s Gambit] When you play this character, you may choose and discard a card to return chosen character to their player\'s hand.',
            optional: true,
            cost: AbilityHelper.costs.discardCardFromOwnHand(),
            cannotTargetFirst: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });

        registrar.addTriggeredAbility({
            title: '[Practical Knowledge] At the end of your turn, if 2 or more cards were put into your discard this turn, draw a card.',
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    this.cardsPutIntoDiscardThisTurnWatcher.countCardsEnteredDiscard(
                        (entry) => entry.owner === context.source.owner
                    ) >= 2,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}

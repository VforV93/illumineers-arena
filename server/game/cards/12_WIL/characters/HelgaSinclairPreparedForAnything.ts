import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutIntoDiscardThisTurnWatcher } from '../../../stateWatchers/CardsPutIntoDiscardThisTurnWatcher';

// rules_text: \Combat Training\ Whenever this character quests, deal 1 damage to chosen opposing character. If 2 or more cards were put into your discard this turn, deal 2 damage instead.
// flavor_text: She'll take on anything for the right price.

export default class HelgaSinclairPreparedForAnything extends CharacterCard {
    private cardsPutIntoDiscardThisTurnWatcher: CardsPutIntoDiscardThisTurnWatcher;

    protected override getImplementationId () {
        return {
            id: '93_WIL',
            internalName: 'helga sinclair_prepared for anything',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPutIntoDiscardThisTurnWatcher = AbilityHelper.stateWatchers.cardsPutIntoDiscardThisTurn(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Combat Training] Whenever this character quests, deal 1 damage to chosen opposing character. If 2 or more cards were put into your discard this turn, deal 2 damage instead.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                    amount:
                        this.cardsPutIntoDiscardThisTurnWatcher.countCardsEnteredDiscard(
                            (entry) => entry.owner === context.source.owner
                        ) >= 2
                            ? 2
                            : 1,
                })),
            },
        });
    }
}

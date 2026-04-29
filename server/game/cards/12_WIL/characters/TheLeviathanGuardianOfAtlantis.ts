import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutIntoDiscardThisTurnWatcher } from '../../../stateWatchers/CardsPutIntoDiscardThisTurnWatcher';


// rules_text: \It's A Machine!\ When you play this character, if 2 or more cards were put into your discard this turn, you may banish any number of chosen opposing characters with total {S} 10 or less.

export default class TheLeviathanGuardianOfAtlantis extends CharacterCard {
    private cardsPutIntoDiscardThisTurnWatcher: CardsPutIntoDiscardThisTurnWatcher;

    protected override getImplementationId () {
        return {
            id: '125_WIL',
            internalName: 'the leviathan_guardian of atlantis',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPutIntoDiscardThisTurnWatcher = AbilityHelper.stateWatchers.cardsPutIntoDiscardThisTurn(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[It\'s A Machine!] When you play this character, if 2 or more cards were put into your discard this turn, you may banish any number of chosen opposing characters with total <STRENGTH> 10 or less.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => this.cardsPutIntoDiscardThisTurnWatcher.countCardsEnteredDiscard(
                    (entry) => entry.owner === context.player
                ) >= 2,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    mode: TargetMode.MaxStat,
                    numCards: 999,
                    cardStat: (card) => (card.isCharacter() ? card.getStrength() : 0),
                    maxStat: () => 10,
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: RelativePlayer.Opponent,
                    immediateEffect: AbilityHelper.immediateEffects.defeat(),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

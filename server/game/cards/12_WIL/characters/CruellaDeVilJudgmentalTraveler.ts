import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CruellaDeVilJudgmentalTraveler extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;
    protected override getImplementationId () {
        return { id: '92_WIL', internalName: 'cruella de vil_judgmental traveler' };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[You\'re Out of Fashion] Whenever this character quests, if you played another character this turn, you may banish chosen damaged character.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => this.cardsPlayedThisPhaseWatcher.getCardsPlayed((entry) => entry.playedBy === context.source.owner && entry.card.isCharacter() && entry.card !== context.source).length > 0,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    canChooseNoCards: true, controller: WildcardRelativePlayer.Any,
                    cardTypeFilter: CardType.Character, zoneFilter: ZoneName.Character,
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    immediateEffect: AbilityHelper.immediateEffects.defeat(),
                }),
            })),
        });
    }
}
